import { isMap, parseDocument, YAMLMap } from "yaml";
import type { ProjectConfig } from "./projectConfigSchema";
import type { Replacement } from "./Replacement";
import { replaceText } from "./replaceText";
import { templateOnlyTasks } from "./templateOnlyTasks";
import { toPackageName } from "./toPackageName";
import { toPortVariable } from "./toPortVariable";

const readMap = (value: unknown) => (isMap(value) ? value : new YAMLMap());

/**
 * Keeps one native service and port per target backend, drops HelloWorld's
 * frontends and HelloWorld-only tasks, then renames the project.
 */
export const transformZapConfig = (
  text: string,
  template: ProjectConfig,
  target: ProjectConfig,
  replacements: Replacement[],
) => {
  const document = parseDocument(text);
  const templateBackend = template.backendServices[0] ?? "backend";

  const templateApps = [
    templateBackend,
    ...template.frontendClients.map((frontend) => frontend.slug),
  ];

  const templatePorts = new Set(templateApps.map(toPortVariable));
  const native = readMap(document.get("native"));
  const backendService = readMap(native.get(templateBackend));

  const otherServices = native.items.filter(
    (item) => !templateApps.includes(String(item.key)),
  );

  const otherPorts =
    (document.getIn(["ports"], false) as { items?: unknown[] })?.items
      ?.map(String)
      .filter((port) => !templatePorts.has(port)) ?? [];

  const backendServices = target.backendServices.map((slug) => {
    const service = backendService.clone() as YAMLMap;

    service.set(
      "cmd",
      String(service.get("cmd")).replaceAll(
        toPackageName(template, templateBackend),
        toPackageName(target, slug),
      ),
    );

    return [slug, service] as const;
  });

  const ports = [...target.backendServices.map(toPortVariable), ...otherPorts];

  const firstBackend = target.backendServices[0];

  if (firstBackend === undefined) {
    document.delete("homepage");
  } else {
    document.set(
      "homepage",
      `http://localhost:\${${toPortVariable(firstBackend)}}/health`,
    );
  }

  if (ports.length === 0) {
    document.delete("ports");
  } else {
    document.set("ports", ports);
  }

  native.items = [
    ...backendServices.map(([slug, service]) =>
      document.createPair(slug, service),
    ),
    ...otherServices,
  ];

  if (native.items.length === 0) {
    document.delete("native");
  } else {
    document.set("native", native);
  }

  for (const task of templateOnlyTasks) {
    document.deleteIn(["tasks", task]);
  }

  return replaceText(document.toString({ lineWidth: 0 }), replacements);
};
