<template>
  <div class="ui-form-input">
    <input v-if="type !== 'textarea'"
      class="p-small"
      :type="type"
      :name="name"
      :required="required"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      :aria-label="placeholder"
      :value="modelValue"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)" />
    <textarea v-else
      class="p-small"
      :name="name"
      :required="required"
      :placeholder="placeholder"
      :aria-label="placeholder"
      :value="modelValue"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)" />


  </div>
</template>

<script setup lang="ts">
defineProps({
  placeholder: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: false,
    default: 'text'
  },
  // optional: v-model support for real forms
  modelValue: {
    type: String,
    required: false,
    default: undefined
  },
  name: {
    type: String,
    required: false,
    default: undefined
  },
  required: {
    type: Boolean,
    required: false,
    default: false
  },
  autocomplete: {
    type: String,
    required: false,
    default: undefined
  }
})

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<style lang="scss" scoped>
.ui-form-input {
  position: relative;
  width: 100%;
  color: var(--grey-600);
  border-bottom: 1px solid var(--grey-600);
  padding: 8px 0;

  input,
  textarea {
    width: 100%;
  }

  textarea {
    resize: none;
    height: 90px;
  }
}
</style>
