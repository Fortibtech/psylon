<?php
namespace App\Validator;

use Symfony\Component\Validator\Constraint;
use Attribute;

#[Attribute(Attribute::TARGET_CLASS)] // ✅ Ajouté ici
class NoSlotOverlap extends Constraint
{
    public string $message = 'Ce créneau chevauche un créneau existant.';

    public function getTargets(): string
    {
        return self::CLASS_CONSTRAINT;
    }
}

