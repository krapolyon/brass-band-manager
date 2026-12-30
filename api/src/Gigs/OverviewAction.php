<?php

declare(strict_types=1);

namespace BrassBand\Gigs;

use BrassBand\Access\CurrentMember;
use BrassBand\Http\Json;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

// GET /api/gigs/overview: the gigs to come with what is left to do on each
// (1.2.0, issue #91). Asks for MANAGE_GIGS: an organiser manages their own
// gigs from the gig (model/gigs.md, "The overview").
final class OverviewAction
{
    public function __construct(private readonly Gigs $gigs)
    {
    }

    public function __invoke(ServerRequestInterface $request, ResponseInterface $response): ResponseInterface
    {
        return Json::write($response, $this->gigs->overview(CurrentMember::of($request)));
    }
}
