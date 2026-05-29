/**
 * AI 心理咨询师 - 小程序入口
 * 全局音乐播放器 + 歌曲管理
 */

// 所有歌曲数据
const ALL_SONGS = [
  { id: 537116, name: '治愈钢琴曲', cat: 'piano', catName: '治愈钢琴' }
];

// 构建 URL 列表
const MUSIC_LIST = ALL_SONGS.map(s => `http://music.163.com/song/media/outer/url?id=${s.id}.mp3`);

const MUSIC_CATEGORIES = [
  { key: 'all', name: '全部' },
  { key: 'piano', name: '🎹 治愈钢琴' },
  { key: 'relax', name: '🎵 放松纯音乐' },
  { key: 'heal', name: '🌿 疗愈空间' }
];

App({
  globalData: {
    sessionId: null,
    musicPlaying: false,
    musicTrackIndex: 0
  },

  onLaunch() {
    console.log('🌿 AI 心理咨询师 已启动');
    wx.removeStorageSync('apiBaseUrl');

    const storedSessionId = wx.getStorageSync('sessionId');
    if (storedSessionId) {
      this.globalData.sessionId = storedSessionId;
    }

    // 创建全局音频播放器
    this.globalAudio = wx.createInnerAudioContext();
    this.globalAudio.loop = true;
    this.globalAudio.volume = 0.2;
    this.globalAudio.obeyMuteSwitch = false;
    this.globalAudio.src = MUSIC_LIST[0];

    this.globalAudio.onError(() => {
      const next = (this.globalData.musicTrackIndex + 1) % MUSIC_LIST.length;
      this.globalData.musicTrackIndex = next;
      this.globalAudio.src = MUSIC_LIST[next];
      if (this.globalData.musicPlaying) {
        this.globalAudio.play();
      }
    });
  },

  /** 获取所有歌曲和分类数据 */
  getAllSongs() { return ALL_SONGS; },
  getCategories() { return MUSIC_CATEGORIES; },
  getMusicList() { return MUSIC_LIST; },

  /** 切换音乐播放/暂停 */
  toggleMusic() {
    if (this.globalData.musicPlaying) {
      this.globalAudio.pause();
      this.globalData.musicPlaying = false;
    } else {
      this.globalAudio.play();
      this.globalData.musicPlaying = true;
    }
    this.notifyMusicState();
    this.notifyCurrentSong(ALL_SONGS[this.globalData.musicTrackIndex].id);
    return this.globalData.musicPlaying;
  },

  /** 播放指定歌曲 */
  playSongById(songId) {
    const idx = ALL_SONGS.findIndex(s => s.id === songId);
    if (idx === -1) return false;
    this.globalData.musicTrackIndex = idx;
    this.globalAudio.src = MUSIC_LIST[idx];
    this.globalAudio.play();
    this.globalData.musicPlaying = true;
    this.notifyMusicState();
    this.notifyCurrentSong(songId);
    return true;
  },

  /** 获取当前播放的歌曲信息 */
  getCurrentSong() {
    return ALL_SONGS[this.globalData.musicTrackIndex] || ALL_SONGS[0];
  },

  /** 通知所有页面更新音乐状态 */
  notifyMusicState() {
    const pages = getCurrentPages();
    pages.forEach(page => {
      if (page.setData && typeof page.setData === 'function') {
        try {
          page.setData({ musicPlaying: this.globalData.musicPlaying });
        } catch (e) {}
      }
    });
  },

  /** 通知所有页面当前播放的歌曲 */
  notifyCurrentSong(songId) {
    const song = ALL_SONGS.find(s => s.id === songId);
    const pages = getCurrentPages();
    pages.forEach(page => {
      if (page.setData && typeof page.setData === 'function') {
        try {
          page.setData({
            nowPlaying: songId,
            currentSongName: song ? song.name : ''
          });
        } catch (e) {}
      }
    });
  },

  getMusicState() { return this.globalData.musicPlaying; },
  getSessionId() { return this.globalData.sessionId; },

  setSessionId(id) {
    this.globalData.sessionId = id;
    wx.setStorageSync('sessionId', id);
  },

  clearSession() {
    this.globalData.sessionId = null;
    wx.removeStorageSync('sessionId');
  }
});
