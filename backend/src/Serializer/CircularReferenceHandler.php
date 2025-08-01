<?php
// src/Serializer/CircularReferenceHandler.php
namespace App\Serializer;

class CircularReferenceHandler
{
    public function handle($object)
    {
        if (method_exists($object, 'getId')) {
            return $object->getId();
        }
        return null;
    }
}
