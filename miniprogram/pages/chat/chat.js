/**
 * 聊天页
 */
const api = require('../../utils/api');
const storage = require('../../utils/storage');

let msgIdCounter = 0;

const MODE_SUGGESTIONS = {
  free: ['最近过得怎么样？','心里有点话想说','今天发生了一件事','突然有点感慨'],
  vent: ['我今天真的好生气','太委屈了，凭什么','心里堵得慌','真的受够了'],
  solve: ['最近遇到了一个难题','不知道该怎么选择','有一个困扰我很久的问题','工作上遇到了瓶颈'],
  relax: ['最近睡得不太好','总是感觉很紧张','想学学怎么放松','感觉身体很紧绷'],
  explore: ['我不知道自己真正想要什么','想更了解自己','我总是在同样的地方跌倒','想知道自己是什么样的人']
};

const MODE_WELCOME = {
  free: '我在这里，静静陪着你', vent: '想说什么都可以，我在听',
  solve: '一起慢慢梳理，不着急', relax: '先深呼吸，让自己慢下来',
  explore: '每个人心里都有一片未知的森林'
};

const MODE_NAMES = {
  free: '💬 自由倾诉', vent: '😤 情绪发泄', solve: '🧠 解决烦恼',
  relax: '🧘 正念放松', explore: '🔍 探索自我'
};

const app = getApp();

Page({
  data: {
    messages: [], inputValue: '', isThinking: false,
    scrollToId: '', showError: false, errorMessage: '',
    suggestions: [], welcomeText: '', modeName: '', currentMode: 'free',
    musicPlaying: false,
    showPanel: false, categories: [], filteredSongs: [],
    activeCat: 'all', nowPlaying: null, currentSongName: ''
  },

  onLoad(options) {
    msgIdCounter = Date.now();
    const mode = options.mode || 'free';
    this.mode = mode;
    this.setData({
      currentMode: mode, modeName: MODE_NAMES[mode] || MODE_NAMES.free,
      welcomeText: MODE_WELCOME[mode] || MODE_WELCOME.free,
      suggestions: MODE_SUGGESTIONS[mode] || MODE_SUGGESTIONS.free,
      musicPlaying: app.getMusicState(),
      categories: app.getCategories(),
      filteredSongs: app.getAllSongs(),
      nowPlaying: (app.getCurrentSong() || {}).id,
      currentSongName: (app.getCurrentSong() || {}).name || ''
    });
  },

  onShow() { this.setData({ musicPlaying: app.getMusicState() }); },

  openMusicPanel() { this.setData({ showPanel: true }); },
  closePanel() { this.setData({ showPanel: false }); },
  stopProp() {},
  preventMove() {},

  switchCat(e) {
    const cat = e.currentTarget.dataset.cat;
    const all = app.getAllSongs();
    this.setData({
      activeCat: cat,
      filteredSongs: cat === 'all' ? all : all.filter(s => s.cat === cat)
    });
  },

  pickSong(e) {
    const id = parseInt(e.currentTarget.dataset.id);
    app.playSongById(id);
    this.setData({ nowPlaying: id, musicPlaying: true });
    setTimeout(() => this.setData({ showPanel: false }), 300);
  },

  toggleMusic() { this.openMusicPanel(); },
  togglePlay() {
    const state = app.toggleMusic();
    this.setData({ musicPlaying: state });
  },
  goBack() { wx.navigateBack(); },
  onInput(e) { this.setData({ inputValue: e.detail.value }); },

  useSuggestion(e) {
    this.setData({ inputValue: e.currentTarget.dataset.text });
    this.sendMessage();
  },

  sendMessage() {
    const content = this.data.inputValue.trim();
    if (!content || this.data.isThinking) return;
    const userMsg = { id: ++msgIdCounter, role: 'user', content, animation: true, time: new Date().toISOString() };
    const messages = [...this.data.messages, userMsg];
    this.setData({ messages, inputValue: '', isThinking: true, showError: false });
    this.scrollToBottom();
    let sessionId = app.getSessionId();
    api.sendMessage(sessionId, content, this.mode)
      .then(result => {
        app.setSessionId(result.sessionId);
        const aiMsg = { id: ++msgIdCounter, role: 'assistant', content: result.reply, animation: true, time: new Date().toISOString() };
        const updatedMessages = [...this.data.messages, aiMsg];
        this.setData({ messages: updatedMessages, isThinking: false });
        this.scrollToBottom();
        storage.saveChatHistory(result.sessionId, updatedMessages);
      })
      .catch(err => {
        this.setData({ isThinking: false });
        this.showError(err.message || '回复获取失败，请稍后再试');
      });
  },

  scrollToBottom() { this.setData({ scrollToId: 'scroll-bottom' }); },

  showError(message) {
    this.setData({ showError: true, errorMessage: message });
    setTimeout(() => this.setData({ showError: false }), 4000);
  },

  onShareAppMessage() {
    return { title: 'AI 心理咨询师 - 一个懂你的聊天伙伴', path: '/pages/index/index' };
  }
});
