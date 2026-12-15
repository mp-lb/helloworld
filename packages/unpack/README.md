# HelloWorld unpack

This private tool builds a new workspace from the template’s committed HEAD. It preserves an empty checkout’s origin and leaves the generated project without template history, examples or the unpack tool itself.

The [input schema](src/projectConfigSchema.ts) defines the supported configuration. CI exercises [a full application](acme-desk.json), [standalone web clients](web.json) and [a library](library.json).
