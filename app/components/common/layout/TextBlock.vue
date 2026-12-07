<!--
  TextBlock <layout-text-block />
  Long-form rich text (privacy policy, cookie policy, terms…).
  Storyblok component: "TextBlock". Field names are matched loosely:
   • title: AdvancedText / richtext / plain text (optional)
   • text | description | content | body | richtext: AdvancedText or richtext (paragraphs, headings, lists, links)
-->
<template>
  <section class="layout-text-block">
    <h1 v-if="hasText(richOf(title))"
      class="layout-text-block__title h3">
      <storyblok-richtext v-if="isRich(title)"
        :content="richOf(title)" />
      <template v-else>{{ title }}</template>
    </h1>

    <div v-if="hasText(richOf(body))"
      class="layout-text-block__body">
      <storyblok-richtext v-if="isRich(body)"
        :content="richOf(body)"
        :allowed-tags="ALLOWED_TAGS" />
      <p v-else>{{ body }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
const props = defineProps({
  blok: {
    type: Object,
    required: true,
  },
})

// tags allowed in the rendered rich text (everything else is stripped)
const ALLOWED_TAGS = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'b', 'strong', 'i', 'em', 'u', 'a', 'br', 'hr', 'blockquote', 'code']

// AdvancedText fields arrive as [{ text: <richtext doc> }]
const richOf = (field: any) => (Array.isArray(field) ? (field[0]?.text ?? field[0]) : field)
const isRich = (field: any) => !!field && typeof field === 'object'
const hasText = (node: any): boolean =>
  typeof node === 'string'
    ? node.trim().length > 0
    : !!node && (!!node.text?.trim?.() || (node.content ?? []).some(hasText))

const title = computed(() => props.blok.title ?? props.blok.heading)
const body = computed(() => {
  const b = props.blok
  return b.text ?? b.description ?? b.content ?? b.body ?? b.richtext ?? b.paragraph
})

if (import.meta.dev && import.meta.client) console.info('[TextBlock] fields:', Object.keys(props.blok), props.blok)
</script>

<style lang="scss" scoped>
.layout-text-block {
  position: relative;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;

  &__title {
    margin-bottom: var(--spacer-32);
    text-align: center;

    @include desktop {
      margin-bottom: var(--spacer-64);
    }
  }

  &__body {
    color: var(--grey);

    // rich text output: spacing + typography from the site mixins
    &:deep(p) {
      margin-bottom: 1em;
    }

    &:deep(h1),
    &:deep(h2) {
      @include h3-alt;
      margin: 1.4em 0 0.5em;
      color: var(--white);
    }

    &:deep(h3),
    &:deep(h4),
    &:deep(h5),
    &:deep(h6) {
      @include p-big;
      margin: 1.2em 0 0.4em;
      color: var(--white);
    }

    // no top margin on the very first element
    &:deep(span > :first-child) {
      margin-top: 0;
    }

    &:deep(ul),
    &:deep(ol) {
      @include p;
      margin: 0 0 1em;
      padding-left: 1.4em;
    }

    &:deep(ul) {
      list-style: disc;
    }

    &:deep(ol) {
      list-style: decimal;
    }

    &:deep(li) {
      margin-bottom: 0.4em;

      p {
        margin: 0;
      }
    }

    &:deep(b),
    &:deep(strong) {
      color: var(--white);
      font-weight: 700;
    }

    &:deep(a) {
      color: var(--yellow);
      text-decoration: underline;
      text-underline-offset: 3px;
      word-break: break-word;
    }

    &:deep(hr) {
      margin: 2em 0;
      border: 0;
      border-top: 1px solid var(--grey-600);
    }
  }
}
</style>
