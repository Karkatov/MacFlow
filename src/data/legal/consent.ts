import type { LegalDocument, Locale } from './types';
import { siteConfig } from '@/config/site';

const SELLER = siteConfig.LEGAL.seller;
const EMAIL = siteConfig.CONTACTS.email;
const REQUISITES_RU = siteConfig.LEGAL.verified
  ? `ИНН ${siteConfig.LEGAL.inn}, адрес ${siteConfig.LEGAL.address}`
  : 'реквизиты (ИНН и адрес) публикуются до начала продаж';
const REQUISITES_EN = siteConfig.LEGAL.verified
  ? `INN ${siteConfig.LEGAL.inn}, address ${siteConfig.LEGAL.address}`
  : 'seller details (INN and address) are published before sales begin';

/**
 * Отдельное согласие на обработку персональных данных и на рекламу.
 *
 * Рабочая редакция по юридическому комплекту v0.6. Согласие оформляется
 * отдельно от акцепта оферты. Требует проверки юристом.
 */
export const personalDataConsent: Record<Locale, LegalDocument> = {
  ru: {
    title: 'Согласие на обработку персональных данных',
    updatedAt: '2026-11-12',
    intro:
      'Настоящее отдельное согласие применяется только там, где обработка действительно основана на согласии. Оно оформляется отдельным действием и не объединяется с принятием оферты или лицензии. Реквизиты и цели требуют подтверждения.',
    sections: [
      {
        id: 'consent',
        title: '1. Текст согласия',
        paragraphs: [
          `Я, субъект персональных данных, свободно, своей волей и в своём интересе даю ${SELLER}, физическому лицу, применяющему НПД, ${REQUISITES_RU}, согласие на обработку указанных ниже данных для конкретной цели, показанной мне до выражения согласия.`,
          'Цель обработки: ответ на обращение в поддержку и связанная с ним переписка. Категории данных: email, имя (если указано), тема и текст обращения, дата и технические журналы, необходимые для ответа.',
          'Операции: сбор, запись, систематизация, накопление, хранение, уточнение, извлечение, использование, блокирование, удаление и уничтожение.',
          `Срок: до достижения цели или отзыва согласия, если закон не требует иного. Отзыв: ${EMAIL}, тема «Отзыв согласия».`,
        ],
      },
      {
        id: 'separate',
        title: '2. Отдельное действие',
        paragraphs: [
          'Согласие оформляется отдельным неотмеченным чекбоксом или кнопкой и не объединяется с «Принимаю оферту» или с согласием на рекламу.',
          'Молчание, заранее проставленная галочка или сам факт покупки не считаются согласием.',
          'Сервер или форма фиксирует версию текста, цель, перечень данных, дату и время, форму, источник и действие пользователя — если такая фиксация реализована.',
        ],
      },
      {
        id: 'basis',
        title: '3. Когда согласие не требуется',
        paragraphs: [
          'Данные, необходимые для заказа, оплаты, лицензирования, доставки и исполнения закона, обрабатываются на договорном или законном основании. Избыточное согласие не является условием покупки.',
          'Отзыв согласия не прекращает обработку, если у Оператора есть иное законное основание или обязанность продолжать хранение.',
        ],
      },
      {
        id: 'advertising',
        title: '4. Согласие на рекламу (отдельно)',
        paragraphs: [
          `Я отдельно и добровольно соглашаюсь получать от MacFlow / ${SELLER} рекламные и информационно-рекламные сообщения о новых версиях, функциях, предложениях и продуктах на указанный мной email.`,
          `Согласие действует до отзыва. Отзыв — ссылка отписки, если она реализована, или письмо на ${EMAIL} с темой «Отписка от рекламы». Отказ от рекламы не влияет на покупку, лицензию, поддержку и обязательные сервисные уведомления.`,
          'Чекбокс рекламы пустой по умолчанию и не обязателен для покупки. Рекламные базы покупателей паков и пользователей приложения не объединяются без отдельного основания.',
        ],
      },
      {
        id: 'rights',
        title: '5. Права субъекта',
        paragraphs: [
          `Субъект вправе отозвать согласие, запросить информацию об обработке, уточнение, блокирование или уничтожение данных при наличии оснований. Запрос: ${EMAIL}, тема «Персональные данные».`,
          'Порядок обработки, сроки хранения и меры защиты описаны в Политике обработки персональных данных.',
        ],
      },
    ],
  },
  en: {
    title: 'Consent to Personal Data Processing',
    updatedAt: '2026-11-12',
    intro:
      'This separate consent applies only where processing is genuinely based on consent. It is given by a separate action and is not combined with accepting the offer or license. Details and purposes require confirmation.',
    sections: [
      {
        id: 'consent',
        title: '1. Consent text',
        paragraphs: [
          `I, the data subject, freely, of my own will and in my own interest, give ${SELLER}, an individual applying the self-employment tax regime, ${REQUISITES_EN}, consent to the processing of the data listed below for the specific purpose shown to me before consent is given.`,
          'Purpose: responding to a support request and related correspondence. Data categories: email, name (if provided), subject and text of the request, date and technical logs needed to reply.',
          'Operations: collection, recording, systematisation, accumulation, storage, clarification, retrieval, use, blocking, deletion and destruction.',
          `Term: until the purpose is achieved or consent is withdrawn, unless the law requires otherwise. Withdrawal: ${EMAIL}, subject “Withdrawal of Consent”.`,
        ],
      },
      {
        id: 'separate',
        title: '2. Separate action',
        paragraphs: [
          'Consent is given via a separate unticked checkbox or button and is not combined with “I accept the offer” or with advertising consent.',
          'Silence, a pre-ticked box or the mere fact of purchase does not constitute consent.',
          'The server or form records the text version, purpose, data list, date and time, form, source and user action — where such recording is implemented.',
        ],
      },
      {
        id: 'basis',
        title: '3. When consent is not required',
        paragraphs: [
          'Data required for ordering, payment, licensing, delivery and legal compliance is processed on a contractual or legal basis. Excessive consent is not a condition of purchase.',
          'Withdrawal of consent does not stop processing where the Operator has another lawful basis or a storage obligation.',
        ],
      },
      {
        id: 'advertising',
        title: '4. Advertising consent (separate)',
        paragraphs: [
          `I separately and voluntarily agree to receive advertising and promotional messages from MacFlow / ${SELLER} about new versions, features, offers and products at the email I provide.`,
          `Consent is valid until withdrawn. Withdrawal is via an unsubscribe link, if implemented, or an email to ${EMAIL} with the subject “Unsubscribe”. Refusing advertising does not affect purchase, license, support or mandatory service notifications.`,
          'The advertising checkbox is unticked by default and is not required for purchase. Advertising databases of pack buyers and app users are not merged without a separate basis.',
        ],
      },
      {
        id: 'rights',
        title: '5. Data subject rights',
        paragraphs: [
          `The data subject may withdraw consent, request information about processing, clarification, blocking or destruction of data where grounds exist. Requests: ${EMAIL}, subject “Personal Data”.`,
          'Processing procedure, retention periods and security measures are described in the Personal Data Processing Policy.',
        ],
      },
    ],
  },
};
