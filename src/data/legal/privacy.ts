import type { LegalDocument, Locale } from './types';
import { legalRequisitesText, siteConfig } from '@/config/site';

const SELLER = siteConfig.LEGAL.seller;
const EMAIL = siteConfig.CONTACTS.email;

/**
 * Политика обработки персональных данных.
 *
 * Рабочая редакция по юридическому комплекту v0.6. Все неизвестные реквизиты
 * намеренно оставлены placeholders. Требует проверки юристом.
 */
export const privacyPolicy: Record<Locale, LegalDocument> = {
  ru: {
    title: 'Политика обработки персональных данных',
    updatedAt: '2026-11-12',
    intro:
      'Политика описывает, какие данные обрабатываются при посещении сайта, использовании приложения MacFlow, покупке Premium и цифровых паков, а также при обращении в поддержку. Это рабочая редакция: реквизиты оператора и отдельные процессы требуют подтверждения.',
    sections: [
      {
        id: 'operator',
        title: '1. Оператор',
        paragraphs: [
          `Оператор: ${SELLER}, физическое лицо, применяющее налог на профессиональный доход.`,
          legalRequisitesText('ru'),
          `Контакт по вопросам персональных данных: ${EMAIL} (тема письма «Персональные данные»). Домен: ${siteConfig.LEGAL.domain}.`,
          'Оператор определяет цели и состав обрабатываемых данных. Если поставщик самостоятельно определяет цели и средства обработки, его роль проверяется отдельно.',
        ],
      },
      {
        id: 'scope',
        title: '2. Область действия и принципы',
        paragraphs: [
          'Политика применяется к сайту, приложению MacFlow для macOS, покупке Premium и отдельных цифровых паков, а также к обращениям в поддержку.',
          'Обработка строится на принципах законности, добросовестности, заранее определённых целей, минимизации данных, ограничения сроков хранения и конфиденциальности.',
          'Данные покупателей приложения и покупателей паков не объединяются автоматически: совпадение email само по себе не создаёт общий профиль.',
        ],
      },
      {
        id: 'data',
        title: '3. Какие данные могут обрабатываться',
        list: [
          'Сайт и поддержка: email, имя (если указано), текст обращения, дата и технические журналы, необходимые для ответа.',
          'Заказ Premium: email, идентификатор заказа, продукт, сумма, валюта, статус оплаты, время и идентификатор лицензии.',
          'Trial и лицензия: для серверной проверки Trial, привязки лицензии к устройству и ограничения числа активаций обрабатываются аппаратный идентификатор macOS (IOPlatformUUID), версия приложения и macOS, IP-адрес, серверные даты и код ошибки. Дата первого запуска дополнительно хранится локально. Серийный номер Mac и MAC-адрес не используются.',
          'Покупка пака: email заказа, идентификатор заказа, пак, статус платежа, журнал выдачи и повторной ссылки.',
          'Платёжные данные: идентификатор или токен транзакции, сумма, статус и данные уведомления провайдера.',
          'Учёт и чеки: сведения, необходимые для налогового, договорного и претензионного учёта.',
          'Реклама: email, факт, версия и дата согласия, факт отписки — только при отдельном добровольном согласии.',
        ],
      },
      {
        id: 'purposes',
        title: '4. Цели и правовые основания',
        paragraphs: [
          'Для каждой цели основание определяется отдельно: заключение и исполнение договора, исполнение обязанностей по закону, законный интерес при соблюдении прав субъекта или отдельное согласие.',
          'Согласие не используется как универсальное основание для данных, объективно необходимых для заказа, оплаты, лицензирования и исполнения закона.',
          'Сервисные сообщения по заказу, безопасности и лицензии не являются рекламой и направляются в рамках исполнения договора или закона.',
        ],
      },
      {
        id: 'localization',
        title: '5. Локализация и передача',
        paragraphs: [
          'При сборе персональных данных граждан Российской Федерации через интернет запись, систематизация, накопление, хранение, уточнение и извлечение должны осуществляться с использованием баз данных на территории Российской Федерации в объёме, предусмотренном законом.',
          'Фактическое размещение основной базы, резервных копий, почты, объектного хранилища, CDN, аналитики, мониторинга, журналов и поддержки требует подтверждения. Оператор не заявляет о полной локализации данных до проверки всех систем и подрядчиков.',
          'Данные могут передаваться платёжному провайдеру, хостингу, почтовому сервису и поставщику хранилища в минимально необходимом объёме и при наличии основания. Поручение обработки определяет цели, данные, операции, конфиденциальность, безопасность, локализацию, помощь при запросах, инциденты и удаление данных.',
          'Трансграничная передача не осуществляется без отдельной проверки и соблюдения требований закона.',
        ],
      },
      {
        id: 'cookies',
        title: '6. Cookies и необязательные технологии',
        paragraphs: [
          'Сайт использует технические cookie и локальное хранилище, необходимые для работы интерфейса, безопасности и сохранения выбора пользователя. Отключить их нельзя.',
          'Необязательные аналитические и рекламные технологии не запускаются до явного выбора пользователя. Согласие на них не объединяется с согласием на обработку персональных данных и не является условием покупки.',
          'Выбор можно изменить в любой момент через «Настройки cookie» в футере.',
          'Аналитика в настоящей редакции не настроена. Если она будет подключена, Политика и cookie-баннер будут обновлены до её запуска.',
        ],
      },
      {
        id: 'retention',
        title: '7. Сроки хранения',
        paragraphs: [
          'Данные хранятся не дольше, чем необходимо для достижения целей, исполнения договора, соблюдения закона и защиты прав. Точные сроки по категориям должны быть утверждены во внутреннем реестре и реализованы технически.',
          'После достижения цели данные удаляются или обезличиваются, если закон не требует иного.',
        ],
      },
      {
        id: 'rights',
        title: '8. Права субъекта',
        paragraphs: [
          'Субъект вправе получать предусмотренную законом информацию, требовать уточнения, блокирования или уничтожения данных при наличии оснований, отзывать согласие в части обработки, основанной на нём, и осуществлять иные права по закону.',
          `Запрос направляется на ${EMAIL} с темой «Персональные данные». Отзыв согласия не прекращает обработку, если у Оператора есть иное законное основание или обязанность хранения.`,
        ],
      },
      {
        id: 'security',
        title: '9. Безопасность и изменения',
        paragraphs: [
          'Оператор принимает разумные организационные и технические меры: ограничение доступа, персональные учётные записи, многофакторную аутентификацию там, где она доступна, обновления, резервное копирование, защищённую передачу, управление секретами и журналирование.',
          'Оператор не заявляет о мерах, которые фактически не реализованы.',
          'Политика может обновляться. Новая редакция применяется с даты публикации и не ухудшает права субъектов задним числом.',
        ],
      },
    ],
  },
  en: {
    title: 'Personal Data Processing Policy',
    updatedAt: '2026-11-12',
    intro:
      'This Policy describes what data is processed when you visit the site, use the MacFlow app, buy Premium or digital packs, or contact support. It is a working draft: the operator details and some processes still require confirmation.',
    sections: [
      {
        id: 'operator',
        title: '1. Operator',
        paragraphs: [
          `Operator: ${SELLER}, an individual applying the self-employment tax regime.`,
          legalRequisitesText('en'),
          `Personal data contact: ${EMAIL} (subject “Personal Data”). Domain: ${siteConfig.LEGAL.domain}.`,
          'The Operator determines the purposes and scope of processing. Where a provider independently determines the purposes and means of processing, its role is assessed separately.',
        ],
      },
      {
        id: 'scope',
        title: '2. Scope and principles',
        paragraphs: [
          'This Policy applies to the site, the MacFlow app for macOS, purchases of Premium and separate digital packs, and support requests.',
          'Processing is based on lawfulness, good faith, predefined purposes, data minimisation, storage limitation and confidentiality.',
          'App buyer data and pack buyer data are not merged automatically: a matching email alone does not create a shared profile.',
        ],
      },
      {
        id: 'data',
        title: '3. Data that may be processed',
        list: [
          'Site and support: email, name (if provided), message text, date and technical logs needed to reply.',
          'Premium order: email, order ID, product, amount, currency, payment status, time and license ID.',
          'Trial and license: for server-side trial verification, binding the license to a device and enforcing the activation limit, the macOS hardware identifier (IOPlatformUUID), app and macOS version, IP address, server dates and an error code are processed. The first-launch date is also stored locally. The Mac serial number and MAC address are not used.',
          'Pack purchase: order email, order ID, pack, payment status, link issue and re-issue log.',
          'Payment data: transaction ID or token, amount, status and provider notification data.',
          'Accounting and receipts: information required for tax, contractual and claims records.',
          'Advertising: email, consent fact, version and date, and opt-out fact — only with separate voluntary consent.',
        ],
      },
      {
        id: 'purposes',
        title: '4. Purposes and legal bases',
        paragraphs: [
          'A separate basis is determined for each purpose: performance of a contract, compliance with law, legitimate interest subject to the rights of the data subject, or separate consent.',
          'Consent is not used as a universal basis for data objectively required for ordering, payment, licensing and legal compliance.',
          'Service messages about orders, security and licensing are not advertising and are sent as part of contract performance or legal obligations.',
        ],
      },
      {
        id: 'localization',
        title: '5. Localisation and sharing',
        paragraphs: [
          'Where personal data of Russian citizens is collected via the internet, recording, systematisation, accumulation, storage, clarification and retrieval must use databases located in the Russian Federation to the extent required by law.',
          'The actual location of the primary database, backups, email, object storage, CDN, analytics, monitoring, logs and support requires confirmation. The Operator does not claim full data localisation until all systems and contractors are verified.',
          'Data may be shared with the payment provider, hosting, email service and storage provider to the minimum extent necessary and on a lawful basis. Data processing instructions define purposes, data, operations, confidentiality, security, localisation, assistance with requests, incidents and deletion.',
          'Cross-border transfer is not carried out without separate review and compliance with legal requirements.',
        ],
      },
      {
        id: 'cookies',
        title: '6. Cookies and optional technologies',
        paragraphs: [
          'The site uses technical cookies and local storage required for the interface, security and remembering your choice. They cannot be disabled.',
          'Optional analytics and advertising technologies do not run until the user makes an explicit choice. Consent to them is not combined with personal data consent and is not a condition of purchase.',
          'You can change your choice at any time via “Cookie settings” in the footer.',
          'Analytics is not configured in this revision. If it is connected, this Policy and the cookie banner will be updated before it starts.',
        ],
      },
      {
        id: 'retention',
        title: '7. Retention',
        paragraphs: [
          'Data is retained no longer than necessary for the purposes, contract performance, legal compliance and protection of rights. Exact retention periods by category must be approved in the internal register and implemented technically.',
          'Once the purpose is achieved, data is deleted or anonymised unless the law requires otherwise.',
        ],
      },
      {
        id: 'rights',
        title: '8. Data subject rights',
        paragraphs: [
          'The data subject may obtain information required by law, request clarification, blocking or destruction where grounds exist, withdraw consent for processing based on it, and exercise other rights under law.',
          `Requests are sent to ${EMAIL} with the subject “Personal Data”. Withdrawal of consent does not stop processing where the Operator has another lawful basis or a storage obligation.`,
        ],
      },
      {
        id: 'security',
        title: '9. Security and changes',
        paragraphs: [
          'The Operator takes reasonable organisational and technical measures: access restriction, individual accounts, multi-factor authentication where available, updates, backups, secure transmission, secret management and logging.',
          'The Operator does not claim measures that are not actually implemented.',
          'This Policy may be updated. A new revision applies from the date of publication and does not retroactively worsen data subject rights.',
        ],
      },
    ],
  },
};
