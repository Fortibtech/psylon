<?php

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;
use App\Validator\NoSlotOverlap;

#[ORM\Entity()]
#[ApiResource(
    normalizationContext: ['groups' => ['availabilitySlot:read']],
    denormalizationContext: ['groups' => ['availabilitySlot:write']]
)]
#[ApiFilter(
    SearchFilter::class,
    properties: [
        'practitioner' => 'exact',
    ]
)]
#[NoSlotOverlap] 
class AvailabilitySlot
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    #[Groups(['availabilitySlot:read', 'user:read'])]
    private ?int $id = null;

    // Ici, c’est maintenant un User (le praticien)
    #[ORM\ManyToOne(targetEntity: User::class, inversedBy: 'availabilitySlots')]
    #[ORM\JoinColumn(nullable: false)]
    #[Assert\NotNull]
    #[Groups(['availabilitySlot:read', 'availabilitySlot:write', 'user:read'])]
    private ?User $practitioner = null;

    #[ORM\Column(type: 'datetime_immutable')]
    #[Assert\NotNull]
    #[Groups(['availabilitySlot:read', 'availabilitySlot:write', 'user:read'])]
    private ?\DateTimeImmutable $startAt = null;

    #[ORM\Column(type: 'datetime_immutable')]
    #[Assert\NotNull]
    #[Assert\Expression(
        "this.getEndAt() > this.getStartAt()",
        message: "La date de fin doit être postérieure à la date de début."
    )]
    #[Groups(['availabilitySlot:read', 'availabilitySlot:write', 'user:read'])]
    private ?\DateTimeImmutable $endAt = null;

    public function getId(): ?int { return $this->id; }
    public function getPractitioner(): ?User { return $this->practitioner; }
    public function setPractitioner(User $practitioner): static { $this->practitioner = $practitioner; return $this; }
    public function getStartAt(): ?\DateTimeImmutable { return $this->startAt; }
    public function setStartAt(\DateTimeImmutable $startAt): static { $this->startAt = $startAt; return $this; }
    public function getEndAt(): ?\DateTimeImmutable { return $this->endAt; }
    public function setEndAt(\DateTimeImmutable $endAt): static { $this->endAt = $endAt; return $this; }
}
