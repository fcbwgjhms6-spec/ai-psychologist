/**
 * 欢迎页
 */
const app = getApp();

Page({
  data: {
    isReady: false,
    musicPlaying: false,
    showPanel: false,
    categories: [],
    filteredSongs: [],
    activeCat: 'all',
    nowPlaying: null,
    currentSongName: ''
  },

  onLoad() {
    this.setData({ musicPlaying: app.getMusicState() });
    // 加载歌曲分类和数据
    this.setData({
      categories: app.getCategories(),
      filteredSongs: app.getAllSongs(),
      nowPlaying: (app.getCurrentSong() || {}).id,
      currentSongName: (app.getCurrentSong() || {}).name || ''
    });
    setTimeout(() => {
      this.setData({ isReady: true });
    }, 100);
  },

  onShow() {
    this.setData({ musicPlaying: app.getMusicState() });
  },

  openMusicPanel() { this.setData({ showPanel: true }); },
  closePanel() { this.setData({ showPanel: false }); },
  stopProp() {},
  preventMove() {},

  switchCat(e) {
    const cat = e.currentTarget.dataset.cat;
    const allSongs = app.getAllSongs();
    this.setData({
      activeCat: cat,
      filteredSongs: cat === 'all' ? allSongs : allSongs.filter(s => s.cat === cat)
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

  goToModes() {
    wx.navigateTo({
      url: '/pages/mode-select/mode-select',
      success: () => { wx.vibrateShort?.({ type: 'light' }).catch(() => {}); }
    });
  },

  onShareAppMessage() {
    return { title: 'AI 心理咨询师 - 一个懂你的聊天伙伴', path: '/pages/index/index' };
  }
});
