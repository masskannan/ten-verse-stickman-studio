export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response('THE 10-VERSE Telegram-to-Cinema Gateway LIVE', { status: 200 });
    }
    const update = await request.json();
    const msg = update.message || {};
    const chatId = msg.chat && msg.chat.id;
    if (!chatId) return new Response('OK', { status: 200 });

    let mode = 'assembler';
    let clipUrl = '';
    let clipType = 'image';
    let promptText = (msg.web_app_data && msg.web_app_data.data) || msg.caption || msg.text || '';

    // Parse Mini App JSON or text command
    try {
      const parsed = JSON.parse(promptText);
      if (parsed.mode) mode = parsed.mode;
    } catch (_) {
      const low = promptText.toLowerCase();
      if (low.includes('arun')) mode = 'arun60';
      else if (low.includes('carbonyx')) mode = 'carbonyx60';
      else if (low.includes('maxloop')) mode = 'maxloop30';
    }

    // If user sent a Video or Photo directly in Telegram, fetch its direct Telegram file URL
    const fileId =
      (msg.video && msg.video.file_id) ||
      (msg.document && msg.document.mime_type && msg.document.mime_type.startsWith('video/') && msg.document.file_id) ||
      (msg.photo && msg.photo.length > 0 && msg.photo[msg.photo.length - 1].file_id);

    if (fileId && env.TELEGRAM_BOT_TOKEN) {
      const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/getFile?file_id=${fileId}`);
      const d = await r.json();
      if (d.ok && d.result && d.result.file_path) {
        clipUrl = `https://api.telegram.org/file/bot${env.TELEGRAM_BOT_TOKEN}/${d.result.file_path}`;
        clipType = (msg.video || (msg.document && msg.document.mime_type && msg.document.mime_type.startsWith('video/'))) ? 'video' : 'image';
        mode = 'assembler';
      }
    }

    if (env.GITHUB_PAT) {
      await fetch('https://api.github.com/repos/masskannan/ten-verse-stickman-studio/actions/workflows/render-cinema.yml/dispatches', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.GITHUB_PAT}`,
          'Accept': 'application/vnd.github+json',
          'User-Agent': 'TenVerseGateway'
        },
        body: JSON.stringify({
          ref: 'main',
          inputs: { mode, clip_url: clipUrl, clip_type: clipType, chat_id: String(chatId) }
        })
      });
      await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: `THE 10-VERSE Render Started!\nMode: ${mode}\nMedia: ${clipUrl ? clipType + ' received' : 'preset/manifest'}`
        })
      });
    }
    return new Response('OK', { status: 200 });
  }
};
