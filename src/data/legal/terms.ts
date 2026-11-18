import type { LegalDocument, Locale } from './types';
import { siteConfig } from '@/config/site';

const SELLER = siteConfig.LEGAL.seller;
const EMAIL = siteConfig.CONTACTS.email;

/**
 * Пользовательское соглашение и лицензия на приложение.
 *
 * Рабочая редакция по юридическому комплекту v0.6. Требует проверки юристом.
 */
export const termsOfUse: Record<Locale, LegalDocument> = {
  ru: {
    title: 'Пользовательское соглашение',
    updatedAt: '2026-11-12',
    intro:
      'Соглашение регулирует использование сайта и приложения MacFlow для macOS. Условия покупки Premium изложены в Публичной оферте, условия цифровых паков — в отдельном разделе оферты. Рабочая редакция требует проверки юристом.',
    sections: [
      {
        id: 'subject',
        title: '1. Предмет',
        paragraphs: [
          `Лицензиар: ${SELLER}, физическое лицо, применяющее налог на профессиональный доход. Контакт: ${EMAIL}.`,
          'MacFlow — программа для macOS, распространяемая напрямую с сайта в формате DMG. App Store не используется.',
          'Соглашение применяется к сайту, приложению, обновлениям и связанным материалам. Исключительные права не отчуждаются.',
        ],
      },
      {
        id: 'license',
        title: '2. Лицензия',
        paragraphs: [
          'Предоставляется простая (неисключительная), непередаваемая лицензия на использование программы в личных целях в пределах оплаченного тарифа.',
          'Разрешено устанавливать и запускать программу на личных устройствах пользователя, использовать её функции в личных целях и добавлять собственные файлы при наличии прав на них.',
          'Разрешено создавать резервные копии в пределах, допускаемых законом.',
        ],
      },
      {
        id: 'term',
        title: '3. Срок действия',
        paragraphs: [
          'Годовой Premium действует 12 месяцев с момента серверной активации после подтверждения оплаты. Автоматического продления и списаний нет.',
          'Бессрочный Premium действует без ограничения срока для набора функций, доступного на момент покупки, и соответствующей основной версии. Включены исправления ошибок и улучшения совместимости этого набора.',
          'Новые крупные функции, самостоятельные сервисы и новые основные версии могут иметь отдельные условия. Право использовать уже приобретённый набор сохраняется.',
          'Окончание годового Premium само по себе не удаляет локальную библиотеку, файлы и настройки.',
        ],
      },
      {
        id: 'devices',
        title: '4. Устройства и перенос',
        paragraphs: [
          'Одна лицензия действует до двух одновременно активных Mac. Дополнительных ограничений нет.',
          'При замене Mac лицензия переносится через поддержку. Переустановка приложения или обновление macOS сами по себе не прекращают оплаченную лицензию.',
        ],
      },
      {
        id: 'technical',
        title: '5. Техническая проверка',
        paragraphs: [
          'Проектный принцип — аппаратный идентификатор macOS (IOPlatformUUID) и криптографическая пара ключей: приватный ключ хранится в macOS Keychain, публичный ключ и серверные даты — на сервере. IOPlatformUUID используется только для проверки Trial, привязки лицензии к устройству и ограничения числа активаций; серийный номер Mac и MAC-адрес не используются.',
          'До подключения серверной активации Trial работает локально: отметка о начале хранится на устройстве и сохраняется между запусками. Интернет и регистрация не нужны; после Trial остаётся временный доступ на 3 минуты.',
          'Очистка Keychain удаляет локальную отметку Trial, но серверная запись по IOPlatformUUID сохраняется. Абсолютную защиту от повторного запуска Trial Лицензиар не обещает.',
        ],
      },
      {
        id: 'restrictions',
        title: '6. Ограничения',
        list: [
          'Не распространять установщик, ключи или доступ третьим лицам без разрешения.',
          'Не сдавать программу в аренду, не продавать доступ и не обходить проверку лицензии.',
          'Не удалять уведомления об авторских правах.',
          'Не использовать программу для нарушения закона или прав третьих лиц.',
          'Не перепродавать и не публиковать исходники цифровых паков; условия использования паков изложены в оферте.',
        ],
      },
      {
        id: 'content',
        title: '7. Пользовательский контент',
        paragraphs: [
          'Пользователь может добавлять собственные видео и изображения. Ответственность за наличие прав на такие файлы и за их содержание несёт пользователь.',
          'Файлы обрабатываются локально на устройстве пользователя и не отправляются на сервер для воспроизведения обоев.',
        ],
      },
      {
        id: 'liability',
        title: '8. Ответственность и изменения',
        paragraphs: [
          'Стороны несут ответственность по законодательству Российской Федерации. Ничто в соглашении не исключает ответственность, которую нельзя исключить или ограничить законом.',
          'Trial и ознакомление с программой не доказывают отсутствие недостатков и не ограничивают права потребителя.',
          'Новая редакция применяется к новым отношениям и не ухудшает задним числом права по ранее оплаченным продуктам.',
        ],
      },
    ],
  },
  en: {
    title: 'Terms of Use',
    updatedAt: '2026-11-12',
    intro:
      'These Terms govern use of the MacFlow site and macOS app. Premium purchase terms are set out in the Public Offer; digital pack terms are in a separate section of the Offer. This working draft requires legal review.',
    sections: [
      {
        id: 'subject',
        title: '1. Subject',
        paragraphs: [
          `Licensor: ${SELLER}, an individual applying the self-employment tax regime. Contact: ${EMAIL}.`,
          'MacFlow is a macOS app distributed directly from the site as a DMG. The App Store is not used.',
          'These Terms apply to the site, the app, updates and related materials. Exclusive rights are not transferred.',
        ],
      },
      {
        id: 'license',
        title: '2. License',
        paragraphs: [
          'A simple (non-exclusive), non-transferable license is granted to use the app for personal purposes within the paid plan.',
          'You may install and run the app on your personal devices, use its features for personal purposes and add your own files if you hold the rights to them.',
          'You may make backups to the extent permitted by law.',
        ],
      },
      {
        id: 'term',
        title: '3. Term',
        paragraphs: [
          'Annual Premium lasts 12 months from server activation after payment confirmation. There is no automatic renewal or charge.',
          'Premium forever has no expiry for the feature set available at the time of purchase and the corresponding major version. It includes bug fixes and compatibility improvements for that set.',
          'New major features, standalone services and new major versions may have separate terms. The right to use the already purchased set is preserved.',
          'Expiry of annual Premium does not by itself delete your local library, files or settings.',
        ],
      },
      {
        id: 'devices',
        title: '4. Devices and transfer',
        paragraphs: [
          'One license works on up to two Macs at the same time. There are no other limits.',
          'When you replace your Mac, the license is transferred via support. Reinstalling the app or updating macOS does not by itself terminate a paid license.',
        ],
      },
      {
        id: 'technical',
        title: '5. Technical verification',
        paragraphs: [
          'The design principle is the macOS hardware identifier (IOPlatformUUID) and a cryptographic key pair: the private key is stored in the macOS Keychain, the public key and server dates on the server. IOPlatformUUID is used only for trial verification, binding the license to a device and enforcing the activation limit; the Mac serial number and MAC address are not used.',
          'Until server activation is connected, the Trial runs locally: the start marker is stored on the device and survives app restarts. No internet or sign-up is required; after the Trial, a 3-minute temporary access remains.',
          'Clearing the Keychain removes the local trial marker, but the server record keyed by IOPlatformUUID remains. The Licensor does not promise absolute protection against restarting the Trial.',
        ],
      },
      {
        id: 'restrictions',
        title: '6. Restrictions',
        list: [
          'Do not distribute the installer, keys or access to third parties without permission.',
          'Do not rent out the app, sell access or bypass license verification.',
          'Do not remove copyright notices.',
          'Do not use the app to violate the law or third-party rights.',
          'Do not resell or publish digital pack source files; pack usage terms are set out in the Offer.',
        ],
      },
      {
        id: 'content',
        title: '7. User content',
        paragraphs: [
          'You may add your own videos and images. You are responsible for holding the rights to such files and for their content.',
          'Files are processed locally on your device and are not uploaded to a server for wallpaper playback.',
        ],
      },
      {
        id: 'liability',
        title: '8. Liability and changes',
        paragraphs: [
          'The parties are liable under the laws of the Russian Federation. Nothing in these Terms excludes liability that cannot be excluded or limited by law.',
          'The Trial and familiarisation with the app do not prove the absence of defects and do not limit consumer rights.',
          'A new revision applies to new relationships and does not retroactively worsen rights under previously paid products.',
        ],
      },
    ],
  },
};
