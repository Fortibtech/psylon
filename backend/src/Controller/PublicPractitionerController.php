<?php
// src/Controller/PublicPractitionerController.php
namespace App\Controller;

use App\Repository\UserRepository;
use App\Repository\AvailabilitySlotRepository;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;

class PublicPractitionerController extends AbstractController
{
    private UserRepository $userRepo;
    private AvailabilitySlotRepository $slotRepo;

    public function __construct(UserRepository $userRepo, AvailabilitySlotRepository $slotRepo)
    {
        $this->userRepo = $userRepo;
        $this->slotRepo = $slotRepo;
    }

    // Liste tous les praticiens (Users ayant un rôle/précision praticien)
    #[Route('/practitioners', name: 'public_practitioner_list', methods: ['GET'])]
    public function list(): JsonResponse
    {
        // Adapté selon ton implémentation (ex : role ou un champ isPractitioner)
        $practitioners = $this->userRepo->findBy(['role' => 'PRACTITIONER']); // ou un champ booléen isPractitioner

        $data = [];
        foreach ($practitioners as $user) {
            $data[] = [
                'id'         => $user->getId(),
                'email'      => $user->getEmail(),
                'nom'        => $user->getNom(),
                'prenom'     => $user->getPrenom(),
                'photoUrl'   => $user->getPhotoUrl(),
                'speciality' => $user->getSpeciality(),
                'bio'        => $user->getBio(),
                'timezone'   => $user->getTimezone(),
                // Tu ajoutes ici tout ce dont tu as besoin côté front
            ];
        }

        return new JsonResponse($data, 200);
    }

    // Détail d'un praticien (User unique)
    #[Route('/practitioners/{id}', name: 'public_practitioner_detail', methods: ['GET'])]
    public function detail(int $id): JsonResponse
    {
        $user = $this->userRepo->find($id);
        if (!$user) {
            return new JsonResponse(['message' => 'Praticien introuvable.'], 404);
        }

        $data = [
            'id'         => $user->getId(),
            'email'      => $user->getEmail(),
            'nom'        => $user->getNom(),
            'prenom'     => $user->getPrenom(),
            'photoUrl'   => $user->getPhotoUrl(),
            'speciality' => $user->getSpeciality(),
            'bio'        => $user->getBio(),
            'timezone'   => $user->getTimezone(),
        ];

        return new JsonResponse($data, 200);
    }

    // Créneaux du praticien (liés à user_id)
    #[Route('/practitioners/{id}/availability-slots', name: 'public_practitioner_availability_slots', methods: ['GET'])]
    public function availabilitySlots(int $id): JsonResponse
    {
        $slots = $this->slotRepo->findBy(['practitioner' => $id], ['startAt' => 'ASC']);
        $data = [];
        foreach ($slots as $slot) {
            $data[] = [
                'id'      => $slot->getId(),
                'startAt' => $slot->getStartAt()?->format(\DateTime::ATOM),
                'endAt'   => $slot->getEndAt()?->format(\DateTime::ATOM),
            ];
        }
        return new JsonResponse($data, 200);
    }
}
