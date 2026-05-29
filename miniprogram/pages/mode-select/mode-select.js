/**
 * 模式选择页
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
    this.setData({
      categories: app.getCategories(),
      filteredSongs: app.getAllSongs(),
      nowPlaying: (app.getCurrentSong() || {}).id,
      currentSongName: (app.getCurrentSong() || {}).name || ''
    });
    setTimeout(() => { this.setData({ isReady: true }); }, 100);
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

  chooseMode(e) {
    const mode = e.currentTarget.dataset.mode;
    wx.navigateTo({
      url: `/pages/chat/chat?mode=${mode}`,
      success: () => { wx.vibrateShort?.({ type: 'light' }).catch(() => {}); }
    });
  },

  goBack() { wx.navigateBack(); }
});
