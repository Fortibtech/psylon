<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Patch;
use App\Repository\UserRepository;
use Doctrine\ORM\Mapping as ORM;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Vich\UploaderBundle\Mapping\Annotation as Vich;
use Symfony\Component\HttpFoundation\File\File;

#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\Table(name: '`user`')]
#[ORM\UniqueConstraint(name: 'UNIQ_IDENTIFIER_EMAIL', columns: ['email'])]
#[Vich\Uploadable]
#[ApiResource(
    normalizationContext: ['groups' => ['user:read']],
    denormalizationContext: ['groups' => ['user:write']],
    operations: [
        new GetCollection(),
        new Get(),
        new Put(
            security: "is_granted('ROLE_USER') and object == user",
            securityMessage: "Vous ne pouvez modifier que votre propre profil."
        ),
        new Patch(
            security: "is_granted('ROLE_USER') and object == user",
            securityMessage: "Vous ne pouvez modifier que votre propre profil."
        ),
    ]
)]
#[ApiFilter(
    SearchFilter::class,
    properties: [
        'nom'        => 'partial',
        'prenom'     => 'partial',
        'email'      => 'partial',
        'role'       => 'exact',
        'speciality' => 'partial',
    ]
)]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id, ORM\GeneratedValue, ORM\Column]
    #[Groups(['user:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 180, unique: true)]
    #[Assert\NotBlank]
    #[Assert\Email]
    #[Groups(['user:read', 'user:write'])]
    private ?string $email = null;

    #[ORM\Column(type: 'json')]
    #[Groups(['user:read','user:write'])]
    private array $roles = []; // PAS NULLABLE

    #[ORM\Column]
    private ?string $password = null;

    #[ORM\Column(length: 255)]
    #[Assert\NotBlank]
    #[Assert\Length(min: 2)]
    #[Groups(['user:read', 'user:write'])]
    private ?string $nom = null;

    #[ORM\Column(length: 255)]
    #[Assert\NotBlank]
    #[Assert\Length(min: 2)]
    #[Groups(['user:read', 'user:write'])]
    private ?string $prenom = null;

    #[ORM\Column(type: 'string', length: 50)]
    #[Assert\Choice(['PATIENT', 'PRACTITIONER'])]
    #[Groups(['user:read', 'user:write'])]
    private ?string $role = null;

    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    #[Groups(['user:read', 'user:write'])]
    private ?string $speciality = null; // que pour PRACTITIONER

    #[ORM\Column(type: 'text', nullable: true)]
    #[Groups(['user:read', 'user:write'])]
    private ?string $bio = null; // que pour PRACTITIONER

    #[ORM\Column(type: 'string', length: 255, nullable: false)]
    #[Assert\NotBlank(message: "Le fuseau horaire est requis.")]
    #[Assert\Timezone(message: "Le fuseau horaire '{{ value }}' n'est pas valide.")]
    #[Groups(['user:read','user:write'])]
    private ?string $timezone = null;

    #[Vich\UploadableField(mapping: 'user_photos', fileNameProperty: 'photoUrl')]
    #[Groups(['user:write'])]
    private ?File $photoFile = null;

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['user:read'])]
    private ?string $photoUrl = null;

    #[ORM\Column(type: 'datetime', nullable: true)]
    private ?\DateTimeInterface $updatedAt = null;

    #[ORM\OneToMany(mappedBy: 'user', targetEntity: Appointment::class, orphanRemoval: true)]
    private Collection $appointments;

    // AJOUT ICI : Lien vers AvailabilitySlot
    #[ORM\OneToMany(mappedBy: 'practitioner', targetEntity: AvailabilitySlot::class, orphanRemoval: true)]
    #[Groups(['user:read'])]
    private Collection $availabilitySlots;

    public function __construct()
    {
        $this->appointments = new ArrayCollection();
        $this->availabilitySlots = new ArrayCollection();
    }

    // ─── GETTERS / SETTERS ───────────────────────────────

    public function getId(): ?int { return $this->id; }

    public function getEmail(): ?string { return $this->email; }
    public function setEmail(string $email): static { $this->email = $email; return $this; }

    public function getUserIdentifier(): string { return (string) $this->email; }

    public function getRoles(): array
    {
        $roles = $this->roles;
        $roles[] = 'ROLE_USER';
        return array_unique($roles);
    }
    public function setRoles(array $roles): static { $this->roles = $roles; return $this; }

    public function getPassword(): ?string { return $this->password; }
    public function setPassword(string $password): static { $this->password = $password; return $this; }

    public function eraseCredentials(): void {}

    public function getNom(): ?string { return $this->nom; }
    public function setNom(string $nom): static { $this->nom = $nom; return $this; }

    public function getPrenom(): ?string { return $this->prenom; }
    public function setPrenom(string $prenom): static { $this->prenom = $prenom; return $this; }

    public function getRole(): ?string { return $this->role; }
    public function setRole(string $role): static { $this->role = $role; return $this; }

    public function getSpeciality(): ?string { return $this->speciality; }
    public function setSpeciality(?string $speciality): static { $this->speciality = $speciality; return $this; }

    public function getBio(): ?string { return $this->bio; }
    public function setBio(?string $bio): static { $this->bio = $bio; return $this; }

    public function getTimezone(): ?string { return $this->timezone; }
    public function setTimezone(string $timezone): static { $this->timezone = $timezone; return $this; }

    public function setPhotoFile(?File $photoFile = null): void
    {
        $this->photoFile = $photoFile;
        if (null !== $photoFile) {
            $this->updatedAt = new \DateTimeImmutable();
        }
    }
    public function getPhotoFile(): ?File { return $this->photoFile; }

    public function getPhotoUrl(): ?string { return $this->photoUrl; }
    public function setPhotoUrl(?string $photoUrl): static { $this->photoUrl = $photoUrl; return $this; }

    public function getUpdatedAt(): ?\DateTimeInterface { return $this->updatedAt; }
    public function setUpdatedAt(?\DateTimeInterface $updatedAt): static { $this->updatedAt = $updatedAt; return $this; }

    /** @return Collection<int, Appointment> */
    public function getAppointments(): Collection { return $this->appointments; }
    public function addAppointment(Appointment $a): static {
        if (!$this->appointments->contains($a)) {
            $this->appointments->add($a);
            $a->setUser($this);
        }
        return $this;
    }
    public function removeAppointment(Appointment $a): static {
        if ($this->appointments->removeElement($a)) {
            if ($a->getUser() === $this) $a->setUser(null);
        }
        return $this;
    }

    // ─── AJOUT MANQUANT POUR LES CRENEAUX ──────────────

    /** @return Collection<int, AvailabilitySlot> */
    public function getAvailabilitySlots(): Collection { return $this->availabilitySlots; }
    public function addAvailabilitySlot(AvailabilitySlot $slot): static {
        if (!$this->availabilitySlots->contains($slot)) {
            $this->availabilitySlots->add($slot);
            $slot->setPractitioner($this);
        }
        return $this;
    }
    public function removeAvailabilitySlot(AvailabilitySlot $slot): static {
        if ($this->availabilitySlots->removeElement($slot)) {
            if ($slot->getPractitioner() === $this) $slot->setPractitioner(null);
        }
        return $this;
    }
}
