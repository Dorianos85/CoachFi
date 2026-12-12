export function chatErrorMessage(kind: "configuration" | "unavailable" | "interrupted", locale?: string) {
  const messages = {
    en: {
      configuration: "AI chat is not configured yet. Please contact support.",
      unavailable: "Mila is temporarily unavailable. Please try again in a moment.",
      interrupted: "The reply was interrupted and may be incomplete. Please try again.",
    },
    pl: {
      configuration: "Czat AI nie jest jeszcze skonfigurowany. Skontaktuj się z obsługą.",
      unavailable: "Mila jest chwilowo niedostępna. Spróbuj ponownie za chwilę.",
      interrupted: "Odpowiedź została przerwana i może być niepełna. Spróbuj ponownie.",
    },
    ja: {
      configuration: "AIチャットはまだ設定されていません。サポートにお問い合わせください。",
      unavailable: "現在ミラを利用できません。しばらくしてからもう一度お試しください。",
      interrupted: "回答が中断され、不完全な可能性があります。もう一度お試しください。",
    },
    es: {
      configuration: "El chat de IA aún no está configurado. Contacta con soporte.",
      unavailable: "Mila no está disponible en este momento. Inténtalo en un instante.",
      interrupted: "Se interrumpió la respuesta y puede estar incompleta. Inténtalo de nuevo.",
    },
    fr: {
      configuration: "Le chat IA n’est pas encore configuré. Contactez l’assistance.",
      unavailable: "Mila est temporairement indisponible. Réessayez dans un instant.",
      interrupted: "La réponse a été interrompue et peut être incomplète. Réessayez.",
    },
    zh: {
      configuration: "AI 聊天尚未配置，请联系支持团队。",
      unavailable: "Mila 暂时无法使用，请稍后重试。",
      interrupted: "回复已中断，内容可能不完整。请重试。",
    },
    hi: {
      configuration: "AI चैट अभी कॉन्फ़िगर नहीं है। सहायता टीम से संपर्क करें।",
      unavailable: "Mila अभी उपलब्ध नहीं है। थोड़ी देर में फिर कोशिश करें।",
      interrupted: "जवाब बीच में रुक गया और अधूरा हो सकता है। फिर कोशिश करें।",
    },
    "pt-BR": {
      configuration: "O chat de IA ainda não está configurado. Entre em contato com o suporte.",
      unavailable: "Mila está temporariamente indisponível. Tente novamente em instantes.",
      interrupted: "A resposta foi interrompida e pode estar incompleta. Tente novamente.",
    },
    tr: {
      configuration: "Yapay zekâ sohbeti henüz yapılandırılmadı. Destek ekibiyle iletişime geçin.",
      unavailable: "Mila şu anda kullanılamıyor. Lütfen biraz sonra tekrar deneyin.",
      interrupted: "Yanıt kesildi ve eksik olabilir. Lütfen tekrar deneyin.",
    },
  };
  const key = locale && Object.hasOwn(messages, locale) ? locale as keyof typeof messages : "en";
  return messages[key][kind];
}
