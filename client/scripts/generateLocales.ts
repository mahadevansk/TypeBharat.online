import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { en } from '../src/shared/i18n/locales/en';
import { ta } from '../src/shared/i18n/locales/ta';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_LOCALES_DIR = path.resolve(__dirname, '../public/locales');

const namespaces = [
  'common',
  'navigation',
  'home',
  'vision',
  'tutorial',
  'kids',
  'speed-test',
  'dashboard',
  'auth',
] as const;

type NamespaceName = (typeof namespaces)[number];

  function getNamespaceData(dict: typeof en, ns: NamespaceName): Record<string, unknown> {
    switch (ns) {
      case 'navigation':
        return {
          nav: dict.nav,
          footer: dict.footer,
        };
      case 'home':
        return {
          home: dict.home,
        };
      case 'vision':
        return {
          title: dict.nav.vision,
          founderBadge: 'Founder Letter',
        };
      case 'tutorial':
        return {
          tutorial: dict.tutorial,
          lessonPlayer: dict.lessonPlayer,
          resultsModal: dict.resultsModal,
        };
      case 'kids':
        return {
          kids: dict.kids,
        };
      case 'speed-test':
        return {
          speedTest: dict.speedTest,
        };
      case 'dashboard':
        return {
          dashboard: dict.dashboard,
        };
      case 'auth':
        return {
          auth: dict.auth,
        };
      case 'common':
      default:
        return {
          common: dict.common,
          sound: dict.sound,
          typingLanguage: dict.typingLanguage,
          siteLanguage: dict.siteLanguage,
          keyboard: dict.keyboard,
          notFound: dict.notFound,
          errorPage: dict.errorPage,
          meta: dict.meta,
        };
    }
  }

  const targetLanguages = [
    { code: 'en', name: 'English', isDraft: false },
    { code: 'ta', name: 'Tamil', isDraft: false },
    { code: 'hi', name: 'Hindi', isDraft: true },
    { code: 'te', name: 'Telugu', isDraft: true },
    { code: 'kn', name: 'Kannada', isDraft: true },
    { code: 'ml', name: 'Malayalam', isDraft: true },
    { code: 'mr', name: 'Marathi', isDraft: true },
    { code: 'bn', name: 'Bengali', isDraft: true },
  ];

  function ensureDir(dir: string) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  export function generateAllLocales() {
    ensureDir(ROOT_LOCALES_DIR);

    for (const lang of targetLanguages) {
      const langDir = path.join(ROOT_LOCALES_DIR, lang.code);
      ensureDir(langDir);

      for (const ns of namespaces) {
        const filePath = path.join(langDir, `${ns}.json`);
        let data: Record<string, unknown>;

        if (lang.code === 'en') {
          data = getNamespaceData(en, ns);
        } else if (lang.code === 'ta') {
          data = getNamespaceData(ta, ns);
        } else {
          // Skeleton / Draft file inheriting English keys with draft status metadata
          const enData = getNamespaceData(en, ns);
          data = {
            _meta: {
              language: lang.code,
              name: lang.name,
              namespace: ns,
              status: 'draft',
              description: `Reference keys for ${lang.name} translation. Edit or translate using TypeBharat translation workflow.`,
            },
            ...enData,
          };
        }

        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
      }
    }

    console.log(`Successfully generated locales in: ${ROOT_LOCALES_DIR}`);
  }

  generateAllLocales();
