// https://github.com/EnCiv/civil-server/issues/65

import React, { useEffect } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import ResetPassword from '../app/components/auth-form/reset-password'

const Component = ResetPassword
const Name = 'ResetPassword'

export default {
  title: Name,
  component: Component,
  argTypes: {},
}

const Template = args => {
  useEffect(() => {
    const previousSocket = window.socket
    window.socket = {
      emit: (handle, token, resetKey, newPassword, cb) => {
        if (handle !== 'reset-password') console.error('emit expected reset-password, got:', handle)
        else setTimeout(() => cb(args.response), 100)
      },
    }
    return () => {
      window.socket = previousSocket
    }
  }, [args.response])
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <div
        style={{
          width: '48em',
          marginLeft: 'auto',
          marginRight: 'auto',
          textAlign: 'center',
          padding: '1rem',
          backgroundColor: '#fff',
          height: '100vh',
        }}
      >
        <div id="synapp">
          <Component {...args} />
        </div>
      </div>
    </div>
  )
}

export const Default = Template.bind({})
Default.args = { response: { success: true } }

// Leave Default interactive because a successful submission redirects the preview.
const submitAndCheckError = async ({ canvasElement, args }) => {
  const canvas = within(canvasElement)
  await userEvent.type(canvas.getByLabelText('RESET KEY FROM EMAIL'), '123456')
  await userEvent.type(canvas.getByLabelText('NEW PASSWORD'), 'Example123!')
  await userEvent.type(canvas.getByLabelText('CONFIRM PASSWORD'), 'Example123!')
  await userEvent.click(canvas.getByRole('button', { name: 'Reset' }))
  await expect(await canvas.findByText(args.response.message)).toBeVisible()
}

// the messages below are owned by the server (civil-server app/lib/reset-password-messages.js); copied here to mock its responses
export const InvalidResetKey = Template.bind({})
InvalidResetKey.play = submitAndCheckError
InvalidResetKey.args = {
  response: {
    success: false,
    code: 'INVALID_RESET_KEY',
    message: 'This reset key is not valid. Please check your email and try again.',
  },
}

export const ExpiredResetKey = Template.bind({})
ExpiredResetKey.play = submitAndCheckError
ExpiredResetKey.args = {
  // Exercise the standalone form's inline error without a host page callback.
  onExpired: undefined,
  response: {
    success: false,
    code: 'RESET_KEY_EXPIRED',
    message: 'This reset key has expired. Please enter your email and we will send a new one.',
  },
}

export const UnknownError = Template.bind({})
UnknownError.play = submitAndCheckError
UnknownError.args = {
  response: {
    success: false,
    code: 'GENERIC_RESET_ERROR',
    message: 'An unknown error occurred while resetting your password. Please try again or contact support.',
  },
}
