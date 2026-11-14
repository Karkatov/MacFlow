import type { LegalDocument, Locale } from './types';
import { siteConfig, pricing } from '@/config/site';

const SELLER = siteConfig.LEGAL.seller;
const EMAIL = siteConfig.CONTACTS.email;

/**
 * Публичная оферта: Premium и цифровые паки.
 *
 * Рабочая редакция по юридическому комплекту v0.6. Цены и реквизиты требуют
 * сверки с checkout. Требует проверки юристом и налоговым специалистом.
 */
export const publicOffer: Record<Locale, LegalDocument> = {
  ru: {
    title: 'Публичная оферта',
    updatedAt: '2026-11-12',
    intro:
      'Настоящий документ является предложением заключить лицензионный договор на изложенных ниже условиях. Он охватывает Premium и отдельные цифровые паки. Рабочая редакция: цены, реквизиты и порядок оплаты требуют подтверждения. На момент публикации оплата не подключена: кнопки покупки показывают «Скоро», фиктивные платежи не проводятся, Premium локально не выдаётся.',
    sections: [
      {
        id: 'seller',
        title: '1. Продавец',
        paragraphs: [
          `Продавец: ${SELLER}, физическое лицо, применяющее налог на профессиональный доход.`,
          `ИНН: ${siteConfig.LEGAL.inn}. Адрес для юридически значимых сообщений: ${siteConfig.LEGAL.address}. Email: ${EMAIL}. Сайт: ${siteConfig.LEGAL.domain}.`,
          'Продавец предоставляет права только в объёме, которым законно располагает.',
        ],
      },
      {
        id: 'product',
        title: '2. Продукт и предмет',
        paragraphs: [
          'MacFlow — программа для macOS, распространяемая с сайта в формате DMG. Premium — лицензия на функции программы.',
          'Пак — самостоятельный цифровой набор файлов, оформляемый по отдельным условиям. Покупка Premium не включает платные паки; покупка пака не активирует Premium.',
          'Состав Premium-функций указан на странице цен и в приложении до оплаты.',
        ],
      },
      {
        id: 'acceptance',
        title: '3. Акцепт',
        paragraphs: [
          'До оплаты Покупателю доступны сведения о продавце, свойствах и системных требованиях продукта, цене, сроке, составе функций, ограничениях, способе получения, лицензии и порядке обращений.',
          'Чекбоксы не отмечаются заранее. Сервер фиксирует версию документов, дату и время, заказ, продукт, цену и подтверждение.',
          'Возврат пользователя на страницу «успешно» сам по себе не подтверждает оплату: заказ считается оплаченным после серверной проверки подлинного уведомления провайдера.',
        ],
      },
      {
        id: 'price',
        title: '4. Цена и оплата',
        paragraphs: [
          `Рабочие цены: годовой Premium — ${pricing.yearly} ₽; специальное предложение — ${pricing.special} ₽ с результатом «бессрочный Premium»; бессрочный Premium — ${pricing.lifetime} ₽; один пак — ${pricing.pack} ₽.`,
          'Специальное предложение даёт тот же результат, что и бессрочный Premium за 890 ₽. Период и условия акции будут опубликованы до подключения оплаты; искусственных таймеров и дефицита нет.',
          'Применяется сумма, показанная в checkout непосредственно перед оплатой. Цены указаны в рублях.',
          'Оплата проходит через внешний интерфейс платёжного провайдера. Продавец не запрашивает и не хранит полный номер карты, CVV/CVC, PIN или одноразовые банковские коды.',
          'Формирование и передача чека НПД, номенклатура и порядок возврата согласуются с налоговым специалистом и провайдером.',
        ],
      },
      {
        id: 'yearly',
        title: '5. Годовой Premium',
        paragraphs: [
          'Годовой Premium действует 12 месяцев с момента серверной активации после подтверждения оплаты. Пока оплата и серверная активация не подключены, годовой Premium не продаётся.',
          'Автоматического продления и автоматического списания нет. Для нового периода нужна новая покупка.',
          'По окончании срока Premium-функции могут стать недоступны. Это не прекращает права на отдельно купленные паки и не является основанием удалять локальные файлы.',
        ],
      },
      {
        id: 'lifetime',
        title: '6. Бессрочный Premium',
        paragraphs: [
          'Предоставляет право без ограничения срока использовать набор Premium-функций, доступный на момент покупки, для соответствующей основной версии MacFlow.',
          'Специальное предложение за 690 ₽ предоставляет тот же набор прав, что и бессрочный Premium за 890 ₽.',
          'Включает исправления ошибок и улучшения совместимости этого набора. Новые крупные функции, самостоятельные сервисы и новые основные версии могут иметь отдельные условия, но право использовать уже приобретённый набор сохраняется.',
        ],
      },
      {
        id: 'trial',
        title: '7. Trial',
        paragraphs: [
          'Trial длится 24 часа по реальному времени с первого запуска. Сейчас он работает локально: отметка о начале хранится на устройстве и сохраняется между запусками, интернет и регистрация не нужны.',
          'Переустановка сама по себе не должна сбрасывать Trial, насколько это обеспечено реализацией. Абсолютной защиты от повторного запуска нет.',
          'После окончания Trial приложение не блокируется полностью: остаётся временный доступ на 3 минуты. Это временный локальный режим до подключения серверной активации.',
          'Trial и ознакомление с программой не доказывают отсутствие недостатков и не ограничивают права потребителя.',
        ],
      },
      {
        id: 'packs',
        title: '8. Цифровые паки',
        paragraphs: [
          'Карточка пака до оплаты указывает название, состав и количество файлов, форматы, разрешение и размеры, ориентацию, общий размер загрузки, совместимость, цену, способ получения и срок ссылки.',
          'После подтверждения оплаты предоставляется ссылка. Она действует 30 календарных дней; в течение срока разрешены повторные скачивания. В течение 12 месяцев с даты покупки поддержка может выдать новую ссылку после проверки заказа.',
          'Истечение ссылки не прекращает лицензию на уже полученные файлы.',
          'Покупателю предоставляется личная неисключительная лицензия на использование файлов как обоев на собственных устройствах, в том числе через MacFlow и другие программы, для личных некоммерческих целей.',
          'Запрещены перепродажа, переиздание, публичное размещение исходников, включение в коммерческие наборы и коммерческое использование без отдельного разрешения. Исключительные права не передаются.',
          'До публикации каждого пака проверяется происхождение всех изображений, видео, шрифтов, музыки и иных элементов; лицензии и договоры сохраняются.',
        ],
      },
      {
        id: 'support',
        title: '9. Поддержка, претензии и возвраты',
        paragraphs: [
          `Обращения: ${EMAIL}. Для поиска заказа могут быть запрошены номер заказа и email. Продавец не запрашивает пароли, полные данные карты, CVV/CVC и одноразовые коды.`,
          'Обращения рассматриваются по существу в соответствии с применимым законодательством. Сам по себе цифровой способ доставки не является универсальным основанием для отказа.',
          'Trial, активация и скачивание не означают автоматического отказа от законных требований. Условия, ухудшающие положение потребителя по сравнению с обязательными нормами закона, не применяются.',
          'Возврат производится тем же способом оплаты через провайдера, где это возможно. Срок зачисления также зависит от банка. Корректировка чека НПД согласуется с налоговым специалистом.',
        ],
      },
      {
        id: 'data',
        title: '10. Персональные данные',
        paragraphs: [
          'Обработка персональных данных регулируется отдельной Политикой. Данные для заказа, оплаты, активации и исполнения закона обрабатываются на соответствующем основании.',
          'Реклама направляется только при наличии отдельного добровольного согласия, когда оно требуется. Согласие на рекламу не является условием покупки.',
        ],
      },
      {
        id: 'liability',
        title: '11. Ответственность и заключительные положения',
        paragraphs: [
          'Стороны несут ответственность по законодательству Российской Федерации. Ничто не исключает ответственность, которую нельзя исключить или ограничить законом.',
          'Новая редакция применяется к новым заказам и не ухудшает задним числом права по ранее оплаченным продуктам.',
        ],
      },
    ],
  },
  en: {
    title: 'Public Offer',
    updatedAt: '2026-11-12',
    intro:
      'This document is an offer to conclude a license agreement on the terms below. It covers Premium and separate digital packs. Working draft: prices, details and payment procedure require confirmation. Payment is not connected at the time of publication: purchase buttons show “Soon”, no fake payments are made, and Premium is not granted locally.',
    sections: [
      {
        id: 'seller',
        title: '1. Seller',
        paragraphs: [
          `Seller: ${SELLER}, an individual applying the self-employment tax regime.`,
          `INN: ${siteConfig.LEGAL.inn}. Address for legally significant communications: ${siteConfig.LEGAL.address}. Email: ${EMAIL}. Site: ${siteConfig.LEGAL.domain}.`,
          'The Seller grants rights only to the extent it lawfully holds them.',
        ],
      },
      {
        id: 'product',
        title: '2. Product and subject',
        paragraphs: [
          'MacFlow is a macOS app distributed from the site as a DMG. Premium is a license for the app features.',
          'A pack is a standalone digital file set governed by separate terms. Buying Premium does not include paid packs; buying a pack does not activate Premium.',
          'The Premium feature set is shown on the pricing page and in the app before payment.',
        ],
      },
      {
        id: 'acceptance',
        title: '3. Acceptance',
        paragraphs: [
          'Before payment, the Buyer has access to information about the seller, the product properties and system requirements, price, term, feature set, limitations, delivery method, license and complaint procedure.',
          'Checkboxes are not pre-ticked. The server records the document version, date and time, order, product, price and confirmation.',
          'Returning to a “success” page does not by itself confirm payment: an order is paid after the server verifies a genuine provider notification.',
        ],
      },
      {
        id: 'price',
        title: '4. Price and payment',
        paragraphs: [
          `Working prices: annual Premium — ${pricing.yearly} ₽; special offer — ${pricing.special} ₽ with the result “Premium forever”; Premium forever — ${pricing.lifetime} ₽; one pack — ${pricing.pack} ₽.`,
          'The special offer produces the same result as Premium forever at 890 ₽. The promo period and terms will be published before payment is connected; there are no artificial timers or scarcity.',
          'The amount shown in the checkout immediately before payment applies. Prices are in rubles.',
          'Payment is made through the external interface of the payment provider. The Seller does not request or store the full card number, CVV/CVC, PIN or one-time banking codes.',
          'Self-employment tax receipt generation and transfer, nomenclature and refund procedure are agreed with a tax specialist and the provider.',
        ],
      },
      {
        id: 'yearly',
        title: '5. Annual Premium',
        paragraphs: [
          'Annual Premium lasts 12 months from server activation after payment confirmation. While payment and server activation are not connected, annual Premium is not sold.',
          'There is no automatic renewal or automatic charge. A new period requires a new purchase.',
          'When the term ends, Premium features may become unavailable. This does not terminate rights to separately purchased packs and is not a reason to delete local files.',
        ],
      },
      {
        id: 'lifetime',
        title: '6. Premium forever',
        paragraphs: [
          'Grants the right to use, without a time limit, the Premium feature set available at the time of purchase for the corresponding major version of MacFlow.',
          'The 690 ₽ special offer grants the same rights as Premium forever at 890 ₽.',
          'It includes bug fixes and compatibility improvements for that set. New major features, standalone services and new major versions may have separate terms, but the right to use the already purchased set is preserved.',
        ],
      },
      {
        id: 'trial',
        title: '7. Trial',
        paragraphs: [
          'The Trial lasts 24 hours in real time from the first launch. It currently runs locally: the start marker is stored on the device and survives app restarts; internet and sign-up are not required.',
          'Reinstallation should not by itself reset the Trial, to the extent implemented. There is no absolute protection against restarting it.',
          'After the Trial ends, the app is not fully blocked: a 3-minute temporary access remains. This is a temporary local mode until server activation is connected.',
          'The Trial and familiarisation with the app do not prove the absence of defects and do not limit consumer rights.',
        ],
      },
      {
        id: 'packs',
        title: '8. Digital packs',
        paragraphs: [
          'Before payment, a pack card states the title, contents and number of files, formats, resolution and dimensions, orientation, total download size, compatibility, price, delivery method and link term.',
          'After payment confirmation, a link is provided. It is valid for 30 calendar days; repeated downloads are allowed during that period. Within 12 months of purchase, support may issue a new link after verifying the order.',
          'Expiry of the link does not terminate the license for files already received.',
          'The Buyer receives a personal non-exclusive license to use the files as wallpapers on their own devices, including via MacFlow and other apps, for personal non-commercial purposes.',
          'Resale, re-publication, public posting of source files, inclusion in commercial sets and commercial use without separate permission are prohibited. Exclusive rights are not transferred.',
          'Before each pack is published, the origin of all images, videos, fonts, music and other elements is verified; licenses and agreements are retained.',
        ],
      },
      {
        id: 'support',
        title: '9. Support, claims and refunds',
        paragraphs: [
          `Requests: ${EMAIL}. An order number and email may be requested to locate the order. The Seller does not request passwords, full card details, CVV/CVC or one-time codes.`,
          'Requests are considered on their merits under applicable law. Digital delivery alone is not a universal ground for refusal.',
          'The Trial, activation and download are not an automatic waiver of lawful claims. Terms that worsen the consumer’s position compared to mandatory law do not apply.',
          'Refunds are made via the original payment method through the provider where possible. Crediting time also depends on the bank. Adjustment of the self-employment tax receipt is agreed with a tax specialist.',
        ],
      },
      {
        id: 'data',
        title: '10. Personal data',
        paragraphs: [
          'Personal data processing is governed by a separate Policy. Data for ordering, payment, activation and legal compliance is processed on the appropriate basis.',
          'Advertising is sent only with separate voluntary consent where required. Consent to advertising is not a condition of purchase.',
        ],
      },
      {
        id: 'liability',
        title: '11. Liability and final provisions',
        paragraphs: [
          'The parties are liable under the laws of the Russian Federation. Nothing excludes liability that cannot be excluded or limited by law.',
          'A new revision applies to new orders and does not retroactively worsen rights under previously paid products.',
        ],
      },
    ],
  },
};
