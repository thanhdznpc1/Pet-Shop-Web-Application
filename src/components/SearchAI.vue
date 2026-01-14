<template>
  <div class="container">
    <h2>Gợi ý từ khóa AI</h2>
    <input v-model="query" placeholder="Nhập từ khoá..." @input="fetchSuggestions" />
    <ul v-if="suggestions.length">
      <li v-for="(s, index) in suggestions" :key="index">{{ s }}</li>
    </ul>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const query = ref('')
const suggestions = ref([])
const fetchSuggestions = async () => {
  if (!query.value.trim()) {
    suggestions.value = []
    return
  }
  const response = await fetch('https://api.openai.com/v1/completions', {
    method: 'POST',
    headers: {
      'Authorization': 'YOUR_OPENAI_API_KEY',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: "text-davinci-003",
      prompt: `Gợi ý từ khoá liên quan đến: "${query.value}"`,
      max_tokens: 50,
      temperature: 0.7,
      n: 3
    })
  })

  const data = await response.json()
  suggestions.value = data.choices.map(choice => choice.text.trim())
}
</script>

<style scoped>
.container {
  padding: 20px;
  max-width: 500px;
}
input {
  width: 100%;
  padding: 10px;
  margin-bottom: 10px;
}
</style>
