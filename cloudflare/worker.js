export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response('THE 10-VERSE Gateway Ready', { status: 200 });
    const update = await request.json();
    const msg = update.message || {};
    const chatId = msg.chat && msg.chat.id;
    const text = (msg.web_app_data && msg.web_app_data.data) || msg.text || '';

    if (chatId && env.GITHUB_PAT) {
      await fetch('https://api.github.com/repos/masskannan/ten-verse-stickman-studio/actions/workflows/render-cinema.yml/dispatches', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.GITHUB_PAT}`,
          'Accept': 'application/vnd.github+json',
          'User-Agent': 'TenVerseWorker'
        },
        body: JSON.stringify({ ref: 'main', inputs: { mode: 'assembler' } })
      });
      await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: `THE 10-VERSE Render Queued!\nInput: ${text}` })
      });
    }
    return new Response('OK', { status: 200 });
  }
};
