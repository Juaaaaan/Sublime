# Spec Delta

## Purpose
Capacidad modificada: el área de texto debe hidratarse sin avisos, porque la página de contacto es la primera que la pinta de forma permanente.

## ADDED Requirements

### Requirement: The text area hydrates without mismatches

El área de texto SHALL producir en el cliente el mismo árbol de nodos que el HTML generado en el servidor, sin nodos de texto propios dentro del `<textarea>`, para que la hidratación no emita avisos de discrepancia.

#### Scenario: Server-rendered text area
- **WHEN** un área de texto se renderiza en servidor y luego se hidrata en cliente
- **THEN** la hidratación no emite ningún aviso de discrepancia (NG0500) y el `<textarea>` no contiene nodos hijos
