import { authAPI, operatorsAPI } from "./auth";
import { controlPlaneAPI } from "./control-plane-api";
import { providersAPI, channelsAPI } from "./providers";
import { contactsAPI } from "./contacts";
import { playbookTemplatesAPI } from "./playbook-templates";
import { onboardingAPI } from "./onboarding";
import { playbooksAPI } from "./playbooks";
import { toolsAPI } from "./tools";
import { runtimeAPI } from "./runtime";
import { jobsAPI } from "./jobs";
import { ordersAPI } from "./orders";
import { inventoryAPI, deliveryPromisesAPI } from "./inventory";
import { shipmentsAPI, pickPackAPI } from "./shipments";
import { integrationsAPI } from "./integrations";

// Composed in the same key order as the original single adminAPI object.
export const adminAPI = {
  ...authAPI,
  ...controlPlaneAPI,
  ...providersAPI,
  ...channelsAPI,
  ...contactsAPI,
  listPlaybookTemplates: playbookTemplatesAPI.listPlaybookTemplates,
  ...onboardingAPI,
  installPlaybookTemplates: playbookTemplatesAPI.installPlaybookTemplates,
  setPlaybookTemplateSelection: playbookTemplatesAPI.setPlaybookTemplateSelection,
  uninstallPlaybookTemplate: playbookTemplatesAPI.uninstallPlaybookTemplate,
  ...playbooksAPI,
  ...toolsAPI,
  ...runtimeAPI,
  ...jobsAPI,
  ...ordersAPI,
  ...inventoryAPI,
  ...deliveryPromisesAPI,
  ...shipmentsAPI,
  ...pickPackAPI,
  ...integrationsAPI,
  ...operatorsAPI,
};
