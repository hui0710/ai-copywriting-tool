<script setup lang="ts">
import { onLaunch, onShow } from '@dcloudio/uni-app'
import { useAd } from '@/composables/useAd'

const { initAd } = useAd()

onLaunch(() => {
  console.log('App Launch')
  initAd()
})

onShow(() => {
  console.log('App Show')
})
</script>

<style>
page {
  background-color: #FAF5FF;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial,
    sans-serif;
}

view, text {
  box-sizing: border-box;
}

button {
  margin: 0;
  padding: 0;
}

button::after {
  border: none;
}
</style>
