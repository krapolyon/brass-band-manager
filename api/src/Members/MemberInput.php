<?php

declare(strict_types=1);

namespace BrassBand\Members;

// The record of a member, all at once: the form that creates or edits a
// member sends every field. A contact field left out is erased.
final class MemberInput
{
    public function __construct(
        public readonly string $nickname,
        public readonly string $firstName,
        public readonly string $lastName,
        public readonly string $email,
        public readonly int $instrumentId,
        public readonly ?string $mobilePhone = null,
        public readonly ?string $streetAddress = null,
        public readonly ?string $postalCode = null,
        public readonly ?string $city = null,
        public readonly ?string $countryCode = null,
        public readonly ?string $addressInstructions = null,
        // A second instrument the member can bring to a gig (1.1.0); null: none.
        public readonly ?int $secondaryInstrumentId = null,
        // "Arrive comme" (1.2.0, issue #90): true, an invited member becomes a
        // guest. Read by the actions of who manages members only, never by the
        // one of the invitation itself; null: left as it is.
        public readonly ?bool $isGuestOnArrival = null,
    ) {
    }
}
