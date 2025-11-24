<template>
  <div style="padding: 20px; font-family: sans-serif; max-width: 600px; margin: 0 auto;">
    <h2>Нагрузочный тест к /items</h2>

    <div style="margin-bottom: 12px;">
      <label>
        Количество запросов:
        <input v-model.number="requestsCount" type="number" min="1" style="margin-left: 8px; width: 80px;" />
      </label>
    </div>

    <div style="margin-bottom: 12px;">
      <label>
        Задержка между запросами (мс):
        <input v-model.number="delayMs" type="number" min="0" style="margin-left: 8px; width: 80px;" />
      </label>
    </div>

    <div style="margin-bottom: 16px;">
      <label>
        <input type="checkbox" v-model="useCursorPagination" />
        Использовать курсорную пагинацию
      </label>
    </div>

    <button
      @click="startLoadTest"
      :disabled="isRunning"
      style="padding: 8px 16px; font-size: 16px;"
    >
      {{ isRunning ? 'Тест запущен...' : 'Старт нагрузочного теста' }}
    </button>

    <div v-if="hasRun" style="margin-top: 20px; padding: 12px; background: #f5f5f5; border-radius: 4px;">
      <p><strong>Отправлено:</strong> {{ stats.sent }} / {{ requestsCount }}</p>
      <p><strong>Успешно:</strong> {{ stats.success }}</p>
      <p><strong>Ошибок:</strong> {{ stats.error }}</p>
      <p><strong>Время выполнения:</strong> {{ isRunning ? elapsedTime : finalElapsedTime }} мс</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue';

const requestsCount = ref(10);
const delayMs = ref(100);
const useCursorPagination = ref(false); // ← переключатель

const hasRun = ref(false);
const isRunning = ref(false);
const startTime = ref(null);
const elapsedTime = ref(0);
const finalElapsedTime = ref(0);
const stats = ref({ sent: 0, success: 0, error: 0 });

let intervalId = null;
let activeRequests = 0;
let lastId = 0; // ← для курсорной пагинации

const sendRequest = () => {
  activeRequests++;


  let url = '/items?limit=100';
  if (useCursorPagination.value && lastId > 0) {
    url += `&afterId=${lastId}`;
  }

	fetch(url)
  .then(async (res) => {
    stats.value.sent++; // ← лучше инкрементировать здесь, а не до fetch

    if (!res.ok) {
      stats.value.error++;
      return;
    }

    // Попытка безопасно распарсить JSON
    let data = [];
    try {
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await res.json();
      } else {
        // Не JSON — считаем ошибкой
        stats.value.error++;
        return;
      }
    } catch (parseError) {
      stats.value.error++;
      console.warn('JSON parse error:', parseError);
      return;
    }

    stats.value.success++;

    // Обновляем lastId только если всё хорошо
    if (useCursorPagination.value && Array.isArray(data) && data.length > 0) {
      lastId = data[data.length - 1].id;
    }
  })
  .catch((err) => {
    stats.value.error++;
    console.error('Fetch error:', err);
  })
  .finally(() => {
    activeRequests--;
    checkIfFinished();
  });

  
};

const checkIfFinished = () => {
  if (stats.value.sent >= requestsCount.value && activeRequests === 0) {
    stopTest();
  }
};

const startLoadTest = () => {
  if (isRunning.value) return; // ← дополнительная защита

  stats.value = { sent: 0, success: 0, error: 0 };
  activeRequests = 0;
  lastId = 0;
  startTime.value = Date.now();
  elapsedTime.value = 0;
  isRunning.value = true; // ← устанавливаем ДО отправки запросов
  hasRun.value = true;

  intervalId = setInterval(() => {
    elapsedTime.value = Date.now() - startTime.value;
  }, 100);

  if (delayMs.value <= 0) {
    for (let i = 0; i < requestsCount.value; i++) {
      sendRequest();
    }
  } else {
    const sendNext = () => {
      if (stats.value.sent < requestsCount.value) {
        sendRequest();
        setTimeout(sendNext, delayMs.value);
      }
    };
    sendNext();
  }
};

const stopTest = () => {
  isRunning.value = false;
  finalElapsedTime.value = Date.now() - startTime.value;
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
};

onBeforeUnmount(() => {
  if (intervalId) clearInterval(intervalId);
});
</script>
