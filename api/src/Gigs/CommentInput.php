<?php

declare(strict_types=1);

namespace BrassBand\Gigs;

final class CommentInput
{
    /**
     * @param string|null $comment Empty or null: the comment is deleted
     */
    public function __construct(public readonly ?string $comment)
    {
    }
}
