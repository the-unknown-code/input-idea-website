<script setup lang="ts">
defineProps({
  blok: {
    type: Object,
    required: true,
  }
})

// submit logic lives in the editable script public/forms/contact.js
const { status, message, showFeedback, submit } = useExternalForm('contact')

const empty = () => ({ firstName: '', lastName: '', phone: '', email: '', message: '', privacy: false, marketing: false })
const data = reactive(empty())

const onSubmit = async (event: Event) => {
  const form = event.target as HTMLFormElement
  const ok = await submit({ ...data, page: location.pathname }, form)
  if (ok) Object.assign(data, empty())
}
</script>

<template>
  <section class="layout-form">
    <div class="layout-grid">
      <div>
        <h1 class="display">
          <storyblok-richtext :content="blok.title[0].text"
            cleanup />
        </h1>
      </div>
      <div>
        <form @submit.prevent="onSubmit">
          <ui-form-input v-model="data.firstName"
            name="firstName"
            placeholder="Nome *"
            autocomplete="given-name"
            required />
          <ui-form-input v-model="data.lastName"
            name="lastName"
            placeholder="Cognome *"
            autocomplete="family-name"
            required />
          <ui-form-input v-model="data.phone"
            name="phone"
            placeholder="Telefono *"
            type="tel"
            autocomplete="tel"
            required />
          <ui-form-input v-model="data.email"
            name="email"
            placeholder="Email *"
            type="email"
            autocomplete="email"
            required />
          <ui-form-input v-model="data.message"
            name="message"
            placeholder="Messaggio *"
            type="textarea"
            required />

          <div class="consents">
            <label class="checkbox p-small --grey">
              <input v-model="data.privacy"
                type="checkbox"
                name="privacy"
                required />
              <span>Ho preso visione dell’informativa sulla privacy*</span>
            </label>
            <label class="checkbox p-small --grey">
              <input v-model="data.marketing"
                type="checkbox"
                name="marketing" />
              <span>Acconsento al trattamento dei dati per finalità di marketing</span>
            </label>
          </div>

          <!-- feedback replaces the button for a few seconds, then the button comes back -->
          <Transition name="form-feedback"
            mode="out-in">
            <p v-if="showFeedback"
              key="feedback"
              :class="['form-status p-small', status === 'success' ? '--yellow' : '--white']"
              role="status">{{ message }}</p>
            <button v-else
              key="button"
              class="submit p-small --yellow"
              type="submit"
              :disabled="status === 'sending'">
              <b>{{ status === 'sending' ? 'Invio in corso…' : 'Invia' }}</b>
              <ui-arrow />
            </button>
          </Transition>
        </form>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.layout-form {
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;

  .form-status {
    margin-top: 16px;
  }

  .consents {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 12px;
  }

  .checkbox {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    cursor: pointer;

    input {
      appearance: none;
      flex: 0 0 auto;
      width: 20px;
      height: 20px;
      margin: 0;
      border: 1px solid var(--grey-600);
      border-radius: 5px;
      cursor: pointer;

      &:checked {
        border-color: var(--yellow);
        background-color: var(--yellow);

        &::after {
          display: block;
          width: 5px;
          height: 10px;
          margin: 2px auto;
          content: '';
          border: solid var(--darkgrey);
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }
      }
    }
  }

  .submit {
    position: relative;
    display: flex;
    flex-direction: row;
    gap: 8px;
    margin-top: 16px;
    padding: 0;
    background: none;
    border: 0;
    color: var(--yellow);
    font-weight: bold;
    cursor: pointer;

    &:disabled {
      opacity: 0.5;
      cursor: default;
    }

    &:deep(.ui-arrow) {
      width: 10px;
      transition: all 320ms var(--ease-out-circ);

      svg {
        width: 100%;
        height: auto;
      }
    }

    @include hover {
      &:hover {
        &:deep(.ui-arrow) {
          transform: translate(2px, -2px);
        }
      }
    }
  }

  .layout-grid {
    >div {
      grid-column: -1 / 1;

      @include desktop {
        grid-column: span 6;
      }

      &:nth-child(2) {
        display: flex;
        flex-direction: column;
        gap: 8px;

        @include mobile {
          margin-top: 32px;
        }
      }
    }
  }
}
</style>
