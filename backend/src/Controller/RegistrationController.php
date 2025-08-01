<?php
// src/Controller/RegistrationController.php

namespace App\Controller;

use App\Entity\User;
use App\Entity\AvailabilitySlot;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

class RegistrationController
{
    public function __construct(
        private EntityManagerInterface $em,
        private UserPasswordHasherInterface $hasher,
        private ValidatorInterface $validator,
        private UserRepository $userRepo
    ) {}

    #[Route('/api/register', name: 'api_register', methods: ['POST'])]
    public function register(Request $req): JsonResponse
    {
        $data = json_decode($req->getContent(), true);

        // Vérifier l’email
        if ($this->userRepo->findOneBy(['email' => $data['email']])) {
            return new JsonResponse(['error' => 'Email déjà utilisé'], 400);
        }

        // Rôle
        $isPractitioner = ($data['role'] ?? 'PATIENT') === 'PRACTITIONER';

        // Créer l’utilisateur
        $user = (new User())
            ->setEmail($data['email'])
            ->setRole($data['role'] ?? 'PATIENT') // Attribut 'role' = 'PATIENT' ou 'PRACTITIONER'
            ->setNom($data['nom'] ?? '')
            ->setPrenom($data['prenom'] ?? '')
            ->setTimezone($data['timezone'] ?? '')
            ->setPassword($data['password']);

        // Attribut "roles" Symfony (droits)
        if ($isPractitioner) {
            $user->setRoles(['ROLE_PRACTITIONER']);
            $user->setSpeciality($data['speciality'] ?? '');
            $user->setBio($data['bio'] ?? '');
        } else {
            $user->setRoles(['ROLE_USER']);
        }

        // Validation
        $errors = $this->validator->validate($user, groups: ['user:write']);
        if (count($errors) > 0) {
            return new JsonResponse(['error' => (string)$errors], 400);
        }

        // Hashage du mot de passe
        $user->setPassword($this->hasher->hashPassword($user, $data['password']));
        $this->em->persist($user);

        $this->em->flush();

        return new JsonResponse([
            'success' => true,
            'role'    => $isPractitioner ? 'PRACTITIONER' : 'PATIENT'
        ], 201);
    }
}
