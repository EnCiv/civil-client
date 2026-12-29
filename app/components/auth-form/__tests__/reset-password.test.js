/**
 * @jest-environment jsdom
 */
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import ResetPassword from '../reset-password'

describe('ResetPassword', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    window.socket = { emit: jest.fn() }
  })

  afterEach(() => {
    jest.useRealTimers()
    delete window.socket
  })

  test('trims a copied key and shows success for a successful response', () => {
    render(<ResetPassword activationToken="token" />)
    fireEvent.change(screen.getByLabelText('RESET KEY FROM EMAIL'), { target: { value: '  resetKey \n' } })
    fireEvent.change(screen.getByLabelText('NEW PASSWORD'), { target: { value: ' password ' } })
    fireEvent.change(screen.getByLabelText('CONFIRM PASSWORD'), { target: { value: ' password ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))

    expect(window.socket.emit).toHaveBeenCalledTimes(1)
    const [event, token, key, password, callback] = window.socket.emit.mock.calls[0]
    expect([event, token, key, password]).toEqual(['reset-password', 'token', 'resetKey', ' password '])
    act(() => callback({ success: true }))
    expect(screen.getByText('Your password was successfully reset! Redirecting you back...')).toBeTruthy()
  })

  test('does not send a key containing only whitespace', () => {
    const { container } = render(<ResetPassword activationToken="token" />)
    fireEvent.change(screen.getByLabelText('RESET KEY FROM EMAIL'), { target: { value: '   ' } })
    fireEvent.change(screen.getByLabelText('NEW PASSWORD'), { target: { value: 'password' } })
    fireEvent.change(screen.getByLabelText('CONFIRM PASSWORD'), { target: { value: 'password' } })
    fireEvent.submit(container.querySelector('form'))

    expect(window.socket.emit).not.toHaveBeenCalled()
    expect(screen.getByText('No reset key provided. Please enter the reset key from your email.')).toBeTruthy()
  })
})
