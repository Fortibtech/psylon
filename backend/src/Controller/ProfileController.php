<?php
// src/Controller/ProfileController.php

namespace App\Controller;

use App\Entity\User;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Bundle\SecurityBundle\Security;

class ProfileController extends AbstractController
{
    private Security $security;
    public function __construct(Security $security) { $this->security = $security; }

    #[Route('/api/profile', name: 'api_profile', methods: ['GET'])]
    public function profile(): JsonResponse
    {
        /** @var User|null $user */
        $user = $this->security->getUser();
        if (!$user) {
            return new JsonResponse(['message' => 'Non authentifié'], 401);
        }
        // On renvoie TOUT sur le user
        return new JsonResponse([
            'id'         => $user->getId(),
            'email'      => $user->getEmail(),
            'nom'        => $user->getNom(),
            'prenom'     => $user->getPrenom(),
            'roles'      => $user->getRoles(),
            'role'       => $user->getRole(),
            'timezone'   => $user->getTimezone(),
            'photoUrl'   => $user->getPhotoUrl(),
            'speciality' => $user->getSpeciality(),
            'bio'        => $user->getBio(),
            // Tu ajoutes ici d'autres champs si besoin
        ], 200);
    }
}
