<?php
namespace App\Validator;

use App\Entity\AvailabilitySlot;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Validator\Constraint;
use Symfony\Component\Validator\ConstraintValidator;
use Symfony\Component\Validator\Exception\UnexpectedTypeException;

class NoSlotOverlapValidator extends ConstraintValidator
{
    private EntityManagerInterface $em;

    public function __construct(EntityManagerInterface $em)
    {
        $this->em = $em;
    }

    public function validate($value, Constraint $constraint)
    {
        if (!$constraint instanceof NoSlotOverlap) {
            throw new UnexpectedTypeException($constraint, NoSlotOverlap::class);
        }

        if (!$value instanceof AvailabilitySlot) {
            return;
        }

        $practitioner = $value->getPractitioner();
        if (!$practitioner) return;

        $qb = $this->em->getRepository(AvailabilitySlot::class)->createQueryBuilder('s');
        $qb
            ->andWhere('s.practitioner = :practitioner')
            ->andWhere('s.id != :currentId OR :currentId IS NULL')
            ->andWhere('s.startAt < :endAt AND s.endAt > :startAt')
            ->setParameter('practitioner', $practitioner)
            ->setParameter('currentId', $value->getId())
            ->setParameter('startAt', $value->getStartAt())
            ->setParameter('endAt', $value->getEndAt());

        $conflict = $qb->getQuery()->getOneOrNullResult();
        if ($conflict) {
            $this->context->buildViolation($constraint->message)
                ->atPath('startAt')
                ->addViolation();
        }
    }
}
