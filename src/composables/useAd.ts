import { ref } from 'vue'

const AD_UNIT_ID = 'adunit-placeholder'

export function useAd() {
  const isAdReady = ref(false)
  const isAdLoading = ref(false)
  let rewardedVideoAd: any = null

  /** 创建激励视频广告实例 */
  function createAd() {
    // #ifdef MP-WEIXIN
    if (!rewardedVideoAd && typeof wx !== 'undefined' && wx.createRewardedVideoAd) {
      rewardedVideoAd = wx.createRewardedVideoAd({
        adUnitId: AD_UNIT_ID
      })

      rewardedVideoAd.onLoad(() => {
        isAdReady.value = true
        isAdLoading.value = false
      })

      rewardedVideoAd.onError((err: any) => {
        console.error('广告加载失败:', err)
        isAdReady.value = false
        isAdLoading.value = false
      })

      isAdReady.value = true
    }
    // #endif

    // #ifdef H5
    isAdReady.value = true
    // #endif
  }

  /** 展示激励视频广告 */
  function showAd(): Promise<boolean> {
    return new Promise((resolve) => {
      // #ifdef MP-WEIXIN
      if (!rewardedVideoAd) {
        resolve(false)
        return
      }

      rewardedVideoAd.show().catch(() => {
        // 广告未加载好，重新加载后展示
        rewardedVideoAd.load().then(() => rewardedVideoAd.show()).catch(() => {
          resolve(false)
        })
      })

      const onClose = (res: any) => {
        rewardedVideoAd.offClose(onClose)
        // isEnded=true 表示完整看完了广告
        resolve(res && res.isEnded)
      }
      rewardedVideoAd.onClose(onClose)
      // #endif

      // #ifdef H5
      // H5端模拟广告效果
      uni.showModal({
        title: '观看广告',
        content: '模拟：观看广告视频后获得1次免费生成机会',
        confirmText: '看完啦',
        cancelText: '取消',
        success: (res) => {
          resolve(res.confirm)
        }
      })
      // #endif
    })
  }

  /** 初始化广告 */
  function initAd() {
    createAd()
  }

  return {
    isAdReady,
    isAdLoading,
    showAd,
    initAd
  }
}
