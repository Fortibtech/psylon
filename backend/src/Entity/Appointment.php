<?php
// src/Entity/Appointment.php

namespace App\Entity;

use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Delete;
use App\Repository\AppointmentRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Validator\Context\ExecutionContextInterface;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;

/**
 * Un RDV peut durer n’importe quelle durée (pas forcément 30 minutes). 
 * On empêche simplement tout chevauchement d’intervalles pour un même praticien.
 */
#[ORM\Entity(repositoryClass: AppointmentRepository::class)]
#[UniqueEntity(
    fields: ['practitioner', 'startAt', 'endAt'],
    message: "Ce créneau est déjà pris pour ce praticien."
)]
#[ApiResource(
    normalizationContext: ['groups' => ['appointment:read']],
    denormalizationContext: ['groups' => ['appointment:write']],
    operations: [
        new GetCollection(),   // GET  /api/appointments
        new Post(),            // POST /api/appointments
        new Get(),             // GET  /api/appointments/{id}
        new Put(),             // PUT  /api/appointments/{id}
        new Delete(),          // DELETE /api/appointments/{id}
    ]
)]
#[ApiFilter(
    SearchFilter::class,
    properties: [
        'practitioner' => 'exact',
        'user'         => 'exact',
    ]
)]
class Appointment
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    #[Groups(['appointment:read'])]
    private ?int $id = null;

    // Patient qui a réservé ce RDV
    #[ORM\ManyToOne(inversedBy: 'appointments')]
    #[ORM\JoinColumn(nullable: false)]
    #[Assert\NotNull]
    #[Groups(['appointment:read', 'appointment:write'])]
    private ?User $user = null;

    // Praticien concerné par ce RDV (C'EST UN USER AUSSI)
    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Assert\NotNull]
    #[Groups(['appointment:read', 'appointment:write'])]
    private ?User $practitioner = null;

    #[ORM\Column(type: 'datetime_immutable')]
    #[Assert\NotNull]
    #[Groups(['appointment:read', 'appointment:write'])]
    private ?\DateTimeImmutable $startAt = null;

    #[ORM\Column(type: 'datetime_immutable')]
    #[Assert\NotNull]
    #[Assert\Expression(
        "this.getEndAt() > this.getStartAt()",
        message: "La date de fin doit être postérieure à la date de début."
    )]
    #[Groups(['appointment:read', 'appointment:write'])]
    private ?\DateTimeImmutable $endAt = null;

    #[ORM\Column(length: 10)]
    #[Assert\Choice(choices: ['PENDING','CONFIRMED','CANCELLED','DONE'])]
    #[Groups(['appointment:read', 'appointment:write'])]
    private ?string $status = 'PENDING';

    public function getId(): ?int { return $this->id; }
    public function getUser(): ?User { return $this->user; }
    public function setUser(User $user): static { $this->user = $user; return $this; }
    public function getPractitioner(): ?User { return $this->practitioner; }
    public function setPractitioner(User $practitioner): static { $this->practitioner = $practitioner; return $this; }
    public function getStartAt(): ?\DateTimeImmutable { return $this->startAt; }
    public function setStartAt(\DateTimeImmutable $startAt): static { $this->startAt = $startAt; return $this; }
    public function getEndAt(): ?\DateTimeImmutable { return $this->endAt; }
    public function setEndAt(\DateTimeImmutable $endAt): static { $this->endAt = $endAt; return $this; }
    public function getStatus(): ?string { return $this->status; }
    public function setStatus(string $status): static { $this->status = $status; return $this; }

    #[Assert\Callback]
    public function validateNoOverlap(ExecutionContextInterface $context, $payload)
    {
        // On vérifie que le praticien, le start et end existent
        if (!$this->practitioner || !$this->startAt || !$this->endAt) {
            return;
        }

        // EntityManager
        $em = $context->getRoot()->get('doctrine')->getManager();
        $repo = $em->getRepository(self::class);

        $qb = $repo->createQueryBuilder('a')
            ->select('COUNT(a.id)')
            ->where('a.practitioner = :prat')
            ->andWhere('a.startAt < :endNew')
            ->andWhere('a.endAt > :startNew')
            ->setParameter('prat', $this->practitioner->getId())
            ->setParameter('startNew', $this->startAt)
            ->setParameter('endNew',   $this->endAt);

        if ($this->id !== null) {
            $qb->andWhere('a.id != :currentId')
               ->setParameter('currentId', $this->id);
        }

        $count = (int) $qb->getQuery()->getSingleScalarResult();

        if ($count > 0) {
            $context
                ->buildViolation('Ce créneau chevauche un rendez-vous existant.')
                ->atPath('startAt')
                ->addViolation();
        }
    }
}
