// What Ask Sulagna can search. Only public pages belong here, because the chat can quote them.
// DocQuery, DocPulse, SpecFlow and DocCraft AI draw their pages with JavaScript, so there is no
// text to read. The project list and blog describe them.
const pages = 'https://sulagnasasmal.github.io/';
const sample = 'Sample docs for a fictional product';
const tool = 'Tool Sulagna built';

export const SOURCES = [
  { name: 'Portfolio', kind: 'About Sulagna', url: 'https://sulagnasasmal.com/', file: 'index.html' },
  { name: 'Project list', kind: 'About Sulagna', url: 'https://sulagnasasmal.com/portfolio.html', file: 'portfolio.html' },
  { name: 'Blog', kind: 'Blog post by Sulagna', url: pages + 'blog/', only: /\/blog\/posts\/[^/]+\/$/ },
  { name: 'VaultPay Payment API', kind: sample, url: pages + 'vaultpay-api-docs/' },
  { name: 'CaseForge Case Management API', kind: sample, url: pages + 'caseforge-api-docs/' },
  { name: 'US Payments Hub', kind: sample, url: pages + 'us-payments-hub/' },
  { name: 'CaseForge SDK', kind: sample, url: pages + 'caseforge-sdk-docs/' },
  { name: 'NexaFlow SDK', kind: sample, url: pages + 'nexaflow-sdk-docs/' },
  { name: 'CaseForge Onboarding Kit', kind: sample, url: pages + 'caseforge-onboarding/' },
  { name: 'Payments API developer onboarding', kind: sample, url: pages + 'developer-onboarding/' },
  { name: 'FraudShield AI Engine', kind: sample, url: pages + 'fraudshield-docs/' },
  { name: 'AML Compliance Training', kind: sample, url: pages + 'aml-compliance-training/' },
  { name: 'Investment management platform docs', kind: sample, url: pages + 'enterprise-investment-management-platform-docs/' },
  { name: 'Fintech Learning Academy', kind: sample, url: pages + 'fintech-learning-academy/' },
  { name: 'Docs content strategy', kind: 'Strategy work by Sulagna', url: pages + 'docs-content-strategy/' },
  { name: 'Docs-as-code portal', kind: 'Work by Sulagna', url: pages + 'docs-as-code-portal/' },
  { name: 'RepoDocs AI', kind: tool, url: pages + 'repodocs-ai/' },
  { name: 'DocForge', kind: tool, url: pages + 'Documentation-Center-Platform/' }
];
