const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ]
});

// ASCII art for "DROT" — compact but clean
const drotArt = `
 ____   ____   ____   _____ 
|  _ \ |  _ \ |  _ \ |_   _|
| | | ||| |_)||| |_)||  | |  
| |_| |||  _ <||  _ <   | |  
|____/ ||_| \|||_| \|  |_|  
`;

// Per-guild command prefixes (resets to "!" on bot restart)
const prefixes = new Map();

function getPrefix(guildId) {
  return prefixes.get(guildId) || '!';
}

client.on('ready', () => {
  console.log(drotArt);
  console.log(`Logged in as ${client.user.tag}!`);
});

// 'async' is REQUIRED here for 'await' to work inside
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!message.guild) return;

  const prefix = getPrefix(message.guild.id);
  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  // ─── Etc ───

  // mogbattles — Mog battle between two contestants
  if (command === 'mogbattles') {
    const mentionedMembers = message.mentions.members;

    // Collect image URLs from attachments and args
    let imageUrls = [];

    if (message.attachments.size === 0) {
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    message.attachments.forEach(att => {
      if (att.contentType?.startsWith('image/')) {
        imageUrls.push(att.url);
      }
    });

    args.forEach(arg => {
      if (arg.match(/^https?:\/\/.+\.(png|jpg|jpeg|gif|webp)/i)) {
        imageUrls.push(arg);
      }
    });

    imageUrls = [...new Set(imageUrls)];

    // OPTION 1: Ping 2 users + paste 2 images — use their names but custom images
    if (mentionedMembers.size >= 2 && imageUrls.length >= 2) {
      const member1 = mentionedMembers.first();
      const member2 = mentionedMembers.at(1);

      const name1 = member1.user.username;
      const name2 = member2.user.username;
      const [url1, url2] = imageUrls;

      const battleMsg = await message.channel.send({
        content: '# **🚨MOG BATTLE**\n**' + name1 + '**  vs  **' + name2 + '**',
        files: [url1, url2]
      });
      await message.delete().catch(() => {});

      await battleMsg.react('⬅️');
      await battleMsg.react('➡️');

      const pingRole = message.guild.roles.cache.find(r => r.id === "1513477090458996919");
      if (pingRole) {
        await message.channel.send('<@&' + pingRole.id + '> **vote!!**');
      }

      return;
    }

    // OPTION 2: Ping 2 users — use their avatars
    if (mentionedMembers.size >= 2) {
      const member1 = mentionedMembers.first();
      const member2 = mentionedMembers.at(1);

      const name1 = member1.user.username;
      const name2 = member2.user.username;
      const url1 = member1.user.displayAvatarURL({ size: 512, extension: 'png' });
      const url2 = member2.user.displayAvatarURL({ size: 512, extension: 'png' });

      const battleMsg = await message.channel.send({
        content: '# **🚨MOG BATTLE**\n**' + name1 + '**  vs  **' + name2 + '**',
        files: [url1, url2]
      });
      await message.delete().catch(() => {});

      await battleMsg.react('⬅️');
      await battleMsg.react('➡️');

      const pingRole = message.guild.roles.cache.find(r => r.id === "1513477090458996919");
      if (pingRole) {
        await message.channel.send('<@&' + pingRole.id + '> **vote!!**');
      }

      return;
    }

    // OPTION 3: Names + images (original method)
    if (imageUrls.length < 2) {
      return message.reply(
        '**Usage:**\n' +
        '`' + prefix + 'mogbattles @user1 @user2` — Battle with user avatars\n' +
        '`' + prefix + 'mogbattles @user1 @user2` + paste 2 images — Battle with custom images\n' +
        '`' + prefix + 'mogbattles [name1] [name2]` + paste 2 images — Battle with custom images'
      );
    }

    const names = args.filter(arg => !arg.match(/^https?:\/\/.+\.(png|jpg|jpeg|gif|webp)/i));
    const name1 = names[0] || 'Contestant 1';
    const name2 = names[1] || 'Contestant 2';

    const [url1, url2] = imageUrls;

    const battleMsg = await message.channel.send({
      content: '# **🚨MOG BATTLE**\n**' + name1 + '**  vs  **' + name2 + '**',
      files: [url1, url2]
    });
    await message.delete().catch(() => {});

    await battleMsg.react('⬅️');
    await battleMsg.react('➡️');

    const pingRole = message.guild.roles.cache.find(r => r.id === "1513477090458996919");
    if (pingRole) {
      await message.channel.send('<@&' + pingRole.id + '> **vote!!**');
    } else {
      console.log('Role "' + MOG_BATTLE_PING_ROLE + '" not found in this server.');
    }
  }
  // !autismrate — Random autism percentage
  if (command === 'autismrate') {
    const rate = Math.floor(Math.random() * 101);
    const target = message.mentions.users.first() || message.author;
    const reply = await message.channel.send(`**${target.username}** is **${rate}%** autistic 🧩`);
    await message.delete().catch(() => {});
    return reply;
  }

  // !pp — Measure PP size for fun
  if (command === 'pp') {
    const target = message.mentions.users.first() || message.author;
    const size = Math.floor(Math.random() * 25) + 1;
    const bar = '8' + '='.repeat(size) + 'D';
    const reply = await message.channel.send(`**${target.username}**'s PP:
${bar} (**${size}cm**)`);
    await message.delete().catch(() => {});
    return reply;
  }

  // !gayrate — Random gay percentage for fun
  if (command === 'gayrate') {
    const rate = Math.floor(Math.random() * 101);
    const target = message.mentions.users.first() || message.author;
    const reply = await message.channel.send(`**${target.username}** is **${rate}%** gay 🏳️‍🌈😭`);
    await message.delete().catch(() => {});
    return reply;
  }

  // !lesbianrate — Random lesbian percentage for fun
  if (command === 'lesbianrate') {
    const rate = Math.floor(Math.random() * 101);
    const target = message.mentions.users.first() || message.author;
    const reply = await message.channel.send(`**${target.username}** is **${rate}%** lesbian 🏳️‍🌈🤮`);
    await message.delete().catch(() => {});
    return reply;
  }

  // !cuckrate — Random cuck percentage for fun
  if (command === 'cuckrate') {
    const rate = Math.floor(Math.random() * 101);
    const target = message.mentions.users.first() || message.author;
    const reply = await message.channel.send(`**${target.username}** is **${rate}%** cuck 😂😂😭`);
    await message.delete().catch(() => {});
    return reply;
  }

  // !orphanrate — Random orphan percentage for fun
  if (command === 'orphanrate') {
    const rate = Math.floor(Math.random() * 101);
    const target = message.mentions.users.first() || message.author;
    const reply = await message.channel.send(`**${target.username}** is **${rate}%** orphan 😂😭`);
    await message.delete().catch(() => {});
    return reply;
  }

  // !nerdrate — Random nerd percentage for fun
  if (command === 'nerdrate') {
    const rate = Math.floor(Math.random() * 101);
    const target = message.mentions.users.first() || message.author;
    const reply = await message.channel.send(`**${target.username}** is **${rate}%** nerd 🤓`);
    await message.delete().catch(() => {});
    return reply;
  }

  // !geekrate — Random geek percentage for fun
  if (command === 'geekrate') {
    const rate = Math.floor(Math.random() * 101);
    const target = message.mentions.users.first() || message.author;
    const reply = await message.channel.send(`**${target.username}** is **${rate}%** geek 🤮🤓`);
    await message.delete().catch(() => {});
    return reply;
  }

  // !mograte — Random mog percentage for fun
  if (command === 'mograte') {
    const rate = Math.floor(Math.random() * 101);
    const target = message.mentions.users.first() || message.author;
    const reply = await message.channel.send(`**${target.username}** is **${rate}%** mogger 🥶`);
    await message.delete().catch(() => {});
    return reply;
  }

  // ─── Info  ───

  // !menu — Show list of all commands
  if (command === 'menu') {
    const reply = await message.channel.send({
      embeds: [{
        color: 0x5865F2,
        fields: [
          {
            name: 'Etc Commands',
            value: `\`${prefix}mogbattles\`\n\`${prefix}autismrate\`\n\`${prefix}pp\`\n\`${prefix}gayrate\`\n\`${prefix}lesbianrate\`\n\`${prefix}cuckrate\`\n\`${prefix}orphanrate\`\n\`${prefix}nerdrate\`\n\`${prefix}geekrate\`\n\`${prefix}mograte\``,
          },
          {
            name: 'Info Commands',
            value: `\`${prefix}menu\`\n\`${prefix}owner\`\n\`${prefix}ping\`\n\`${prefix}avatar\`\n\`${prefix}userinfo\``,
          },
          {
            name: 'Moderation Commands',
            value: `\`${prefix}timeout\` / \`${prefix}to\` / \`${prefix}mute\`\n\`${prefix}rto\` / \`${prefix}removetimeout\` / \`${prefix}unmute\`\n\`${prefix}kick\`\n\`${prefix}ban\`\n\`${prefix}purge\` / \`${prefix}remove\` / \`${prefix}delete\`\n\`${prefix}setprefix\``,
          },
        ],
        image: { url: 'https://cdn.discordapp.com/attachments/1513604611171156032/1515839839637995530/image.png?ex=6a30775c&is=6a2f25dc&hm=c3248565ad220ff2ca1156b69d9ff8a30f31ddd6390aeecc22eb10eced4660ae&' },
        footer: { text: 'vsco.co/havesexnext' },
        timestamp: new Date().toISOString(),
      }]
    });
    await message.delete().catch(() => {});
    return reply;
  }

  // setprefix — Change the command prefix for this server
  if (command === 'setprefix') {
    if (!message.member.permissions.has('Administrator')) {
      return message.reply('You need the Administrator permission to change the prefix.');
    }
    const newPrefix = args[0];
    if (!newPrefix || newPrefix.length > 5 || /\s/.test(newPrefix)) {
      return message.reply(`Usage: \`${prefix}setprefix <newprefix>\` (max 5 characters, no spaces)`);
    }
    prefixes.set(message.guild.id, newPrefix);
    const reply = await message.channel.send(`Prefix changed to \`${newPrefix}\`. Use \`${newPrefix}menu\` to see commands.`);
    await message.delete().catch(() => {});
    return reply;
  }

  // !owner — Shows who made the bot
  if (command === 'owner') {
    const reply = await message.channel.send('The bot was made by @kissbitches');
    await message.delete().catch(() => {});
    return reply;
  }

  // ─── Moderation  ───

  // !timeout / !to / !mute — Timeout a user
  if (command === 'timeout' || command === 'to' || command === 'mute') {
    if (!message.member.permissions.has('ModerateMembers')) {
      return message.reply('You do not have permission to timeout members.');
    }
    const target = message.mentions.members.first();
    if (!target) return message.reply('Please mention a user to timeout.');
    const duration = parseInt(args[1]) || 10;
    const reason = args.slice(2).join(' ') || 'No reason provided';
    try {
      await target.timeout(duration * 60 * 1000, reason);
      const reply = await message.channel.send(`**${target.user.username}** has been timed out for **${duration} minute(s)**.\nReason: ${reason}`);
      await message.delete().catch(() => {});
      return reply;
    } catch (err) {
      return message.reply('Failed to timeout that user. Check my permissions and role hierarchy.');
    }
  }

  // !rto / !removetimeout / !unmute — Remove timeout from a user
  if (command === 'rto' || command === 'removetimeout' || command === 'unmute') {
    if (!message.member.permissions.has('ModerateMembers')) {
      return message.reply('You do not have permission to remove timeouts.');
    }
    const target = message.mentions.members.first();
    if (!target) return message.reply('Please mention a user to untimeout.');
    try {
      await target.timeout(null);
      const reply = await message.channel.send(`**${target.user.username}** has been untimed out.`);
      await message.delete().catch(() => {});
      return reply;
    } catch (err) {
      return message.reply('Failed to remove timeout. Check my permissions.');
    }
  }

  // !kick — Kick a user
  if (command === 'kick') {
    if (!message.member.permissions.has('KickMembers')) {
      return message.reply('You do not have permission to kick members.');
    }
    const target = message.mentions.members.first();
    if (!target) return message.reply('Please mention a user to kick.');
    const reason = args.slice(1).join(' ') || 'No reason provided';
    try {
      await target.kick(reason);
      const reply = await message.channel.send(`**${target.user.username}** has been kicked.\nReason: ${reason}`);
      await message.delete().catch(() => {});
      return reply;
    } catch (err) {
      return message.reply('Failed to kick that user. Check my permissions and role hierarchy.');
    }
  }

  // !ban — Ban a user
  if (command === 'ban') {
    if (!message.member.permissions.has('BanMembers')) {
      return message.reply('You do not have permission to ban members.');
    }
    const target = message.mentions.members.first();
    if (!target) return message.reply('Please mention a user to ban.');
    const reason = args.slice(1).join(' ') || 'No reason provided';
    try {
      await target.ban({ reason });
      const reply = await message.channel.send(`**${target.user.username}** has been banned.\nReason: ${reason}`);
      await message.delete().catch(() => {});
      return reply;
    } catch (err) {
      return message.reply('Failed to ban that user. Check my permissions and role hierarchy.');
    }
  }

  // !purge / !remove / !delete — Delete messages in bulk
  if (command === 'purge' || command === 'remove' || command === 'delete') {
    if (!message.member.permissions.has('ManageMessages')) {
      return message.reply('You do not have permission to manage messages.');
    }
    let amount = args[0];
    if (amount === 'all') amount = 100;
    amount = parseInt(amount);
    if (isNaN(amount) || amount < 1 || amount > 100) {
      return message.reply('Please provide a number between 1 and 100, or use `all`.');
    }
    try {
      await message.channel.bulkDelete(amount + 1, true);
      const sent = await message.channel.send(`🗑️ Deleted **${amount}** message(s).`);
      setTimeout(() => sent.delete().catch(() => {}), 3000);
    } catch (err) {
      const reply = await message.channel.send('Failed to delete messages. Messages older than 14 days cannot be bulk deleted.');
      await message.delete().catch(() => {});
      return reply;
    }
  }

  // ─── Utility ───

  // !avatar — Get a user's avatar
  if (command === 'avatar') {
    const target = message.mentions.users.first() || message.author;
    const avatarURL = target.displayAvatarURL({ size: 1024, extension: 'png' });
    const reply = await message.channel.send({ content: `**${target.username}**'s avatar:`, files: [avatarURL] });
    await message.delete().catch(() => {});
    return reply;
  }

  // !userinfo — Get user info
  if (command === 'userinfo') {
    const target = message.mentions.members.first() || message.member;
    const user = target.user;
    const embed = {
      color: 0x5865F2,
      title: `User Info — ${user.username}`,
      thumbnail: { url: user.displayAvatarURL({ size: 256 }) },
      fields: [
        { name: 'ID', value: user.id, inline: true },
        { name: 'Bot?', value: user.bot ? 'Yes' : 'No', inline: true },
        { name: 'Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'Joined Server', value: `<t:${Math.floor(target.joinedTimestamp / 1000)}:R>`, inline: true },
        { name: 'Roles', value: target.roles.cache.map(r => r.name).slice(0, -1).join(', ') || 'None' },
      ],
      footer: { text: `Requested by ${message.author.username}` },
      timestamp: new Date().toISOString(),
    };
    const reply = await message.channel.send({ embeds: [embed] });
    await message.delete().catch(() => {});
    return reply;
  }

  // !ping — Bot latency
  if (command === 'ping') {
    const startTime = message.createdTimestamp;
    const sent = await message.channel.send('Pinging...');
    const latency = sent.createdTimestamp - startTime;
    const apiLatency = Math.round(client.ws.ping);
    return sent.edit(`Here's the ping:\nBot Latency: **${latency}ms**\nAPI Latency: **${apiLatency}ms**`);
  }

});

client.login('DISCORD_BOT_TOKEN');
