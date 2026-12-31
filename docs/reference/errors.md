---
title: "Errors: InvalidLength, InvalidFormat, InvalidChecksum"
description: "The errors that validate() returns for a bad number, such as InvalidLength, InvalidFormat and InvalidChecksum, and what each one means."
---

# Errors

`validate()` returns one of these in `error`. Each has a `name`, equal to the heading below, and a `message` in English.

The page of each number shows inputs that cause these errors.

## `ValidationError` {#validationerror}

The parent class of the others.

## `InvalidLength` {#invalidlength}

The number has too few or too many characters.

## `InvalidFormat` {#invalidformat}

A character is in a place where it isn't allowed, such as a letter in a number made only of digits.

## `InvalidChecksum` {#invalidchecksum}

The check digit doesn't match the rest of the number.

## `InvalidComponent` {#invalidcomponent}

A part of the number that has a meaning holds a value that isn't possible, such as a birth date of 31 February or an unknown region code.
