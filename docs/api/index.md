# API Reference

> ⏳ **Coming soon** — API reference documentation will be auto-generated from source code XML comments using DocFX metadata extraction.

## How It Will Work

When .NET source projects exist under `src/`, run:

```bash
docfx metadata docfx.json
```

This extracts XML documentation comments from all `*.csproj` files and generates YAML files in the `api/` directory. The `docfx build` step then renders them as browsable API reference pages.

## Planned API Surfaces

- **Backend REST API** — All endpoints, request/response models, authentication
- **Shared Types** — DTOs, enums, value objects shared across layers
- **Domain Model** — Entities, aggregates, domain events (if using C#)

---

To enable API doc generation, update `docfx.json` `metadata` section once source projects are added under `src/`.
