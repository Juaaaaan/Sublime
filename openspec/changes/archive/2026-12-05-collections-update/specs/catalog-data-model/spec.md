# Spec Delta

## ADDED Requirements

### Requirement: Signed image addresses are served from their public address
Cuando la imagen principal esté guardada como URL firmada de Storage, la web SHALL pedirla por su URL pública equivalente, sin token. Las demás direcciones NO SHALL cambiar de ruta.

#### Scenario: Signed address
- **WHEN** la imagen guardada es una URL `/storage/v1/object/sign/<bucket>/<fichero>?token=…`
- **THEN** se pide `/storage/v1/object/public/<bucket>/<fichero>`

#### Scenario: Other address
- **WHEN** la imagen es una URL externa o ya pública
- **THEN** su ruta no cambia
