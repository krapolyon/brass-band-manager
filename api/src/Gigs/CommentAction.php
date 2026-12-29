<?php

declare(strict_types=1);

namespace BrassBand\Gigs;

use BrassBand\Access\AccessRules;
use BrassBand\Access\CurrentMember;
use BrassBand\Http\ApiError;
use BrassBand\Http\FieldErrors;
use BrassBand\Http\Input;
use BrassBand\Http\Json;
use Doctrine\DBAL\Connection;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

// PUT /api/gigs/{id}/slots/{slotId}/answer/comment: the member who asks
// leaves a comment with their answer, or deletes it (1.2.0, issue #68).
// PUT /api/gigs/{id}/slots/{slotId}/answers/{memberId}/comment: the same, for
// whoever may note the answer of that member (RequireAnswerer on the route).
//
// Only with an answer (409 "notAnswered"), whatever it is, and as long as the
// member can answer. Nobody is notified, and nothing says who wrote it.
// Rules: model/gigs.md, "A comment with an answer". Answers the gig.
final class CommentAction
{
    public const MAX_LENGTH = 140;

    /**
     * @param bool $forAnother The address names the member the comment is for
     */
    public function __construct(
        private readonly Connection $database,
        private readonly Gigs $gigs,
        private readonly bool $forAnother,
    ) {
    }

    /**
     * @param array{id: string, slotId: string, memberId?: string} $arguments
     */
    public function __invoke(ServerRequestInterface $request, ResponseInterface $response, array $arguments): ResponseInterface
    {
        $me = CurrentMember::of($request);
        $gigId = (int) $arguments['id'];
        $slotId = (int) $arguments['slotId'];
        $memberId = $this->forAnother ? (int) ($arguments['memberId'] ?? 0) : $me->id;
        $input = Input::from($request, CommentInput::class);

        $errors = new FieldErrors();
        // One line: a line break typed or pasted becomes a space.
        $line = $input->comment === null ? null : preg_replace('/\s+/u', ' ', $input->comment);
        $comment = $errors->optionalText('comment', $line, self::MAX_LENGTH);
        $errors->throwIfAny();

        $this->database->transactional(function () use ($me, $gigId, $slotId, $memberId, $comment): void {
            $gig = $this->gigs->rowVisibleTo($me, $gigId, lock: true);
            $this->gigs->mustHaveSlot($gigId, $slotId);
            // As for an answer: only a current member.
            $current = AccessRules::SIGN_IN_STATUSES_SQL;
            if ($this->database->fetchOne("SELECT 1 FROM member WHERE id = ? AND status IN ({$current})", [$memberId]) === false) {
                throw new ApiError(404, 'notFound');
            }
            if (!in_array($gig['status'], GigStatus::OPEN, true) || Gigs::isOver($gig)) {
                throw new ApiError(409, 'gigNotOpen');
            }
            $key = ['gigSlotId' => $slotId, 'memberId' => $memberId];
            if ($this->database->fetchOne('SELECT 1 FROM gigSlotAttendance WHERE gigSlotId = ? AND memberId = ?', array_values($key)) === false) {
                throw new ApiError(409, 'notAnswered');
            }
            $this->database->update('gigSlotAttendance', ['comment' => $comment, 'updatedByMemberId' => $me->id], $key);
        });

        return Json::write($response, $this->gigs->one($me, $gigId));
    }
}
