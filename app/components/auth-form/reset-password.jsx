// https://github.com/EnCiv/civil-server/issues/65

'use strict'

import React, { useEffect, useState } from 'react'
import { createUseStyles } from 'react-jss'
import { FormInput } from './form-input'
import { AuthBtn } from './auth-btn'
import cx from 'classnames'

function ResetPassword({ activationToken, returnTo, onExpired }) {
  const classes = useStyles()
  const [infoMessage, setInfoMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [resetKey, setResetKey] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [token, setToken] = useState(activationToken)
  const MISSING_RESET_KEY = 'No reset key provided. Please enter the reset key from your email.'
  const MISSING_PASSWORDS = 'Password is missing. Please enter and confirm your new password.'
  const PASSWORD_MISMATCH_ERROR = "Your passwords don't match. Please try again."

  useEffect(() => {
    setToken(activationToken)
  }, [activationToken])



  const sendResetPassword = e => {
    e.preventDefault()
    setInfoMessage('')
    setFormError('')
    const key = resetKey.trim()
    if (!key) {
      setInfoMessage('')
      setFormError(MISSING_RESET_KEY)
      return
    }
    if (!newPassword || !confirmPassword) {
      setInfoMessage('')
      setFormError(MISSING_PASSWORDS)
      return
    }
    if (!doPasswordsMatch(newPassword, confirmPassword)) {
      setInfoMessage('')
      setFormError(PASSWORD_MISMATCH_ERROR)
      return
    }
    setInfoMessage('One moment...')
    window.socket.emit('reset-password', token, key, newPassword, response => {
      if (!response?.success) {
        console.error('Error resetting password: ', response?.code)
        // the host page can offer to send a new email; without it, show the server's message here
        if (response?.code === 'RESET_KEY_EXPIRED' && onExpired) return onExpired(response.message)
        setInfoMessage('')
        setFormError(response?.message)
        return
      }
      setInfoMessage('Your password was successfully reset! Redirecting you back...')
      setFormError('')
      // is the timeout really necessary? copied from synapp
      setTimeout(() => (location.href = returnTo || '/join'), 800)
    })
  }

  const updateResetKeyValue = e => {
    setResetKey(e.target.value)
    setFormError('')
  }

  const updateNewPasswordValue = e => {
    setNewPassword(e.target.value)
    checkPasswords(e.target.value, confirmPassword)
  }

  const updateConfirmPasswordValue = e => {
    setConfirmPassword(e.target.value)
    checkPasswords(newPassword, e.target.value)
  }

  const checkPasswords = (newPass, confirmPass) => {
    if (doPasswordsMatch(newPass, confirmPass)) {
      setFormError('')
    } else {
      setFormError(PASSWORD_MISMATCH_ERROR)
    }
  }

  const doPasswordsMatch = (newPass, confirmPass) => {
    return !newPass || !confirmPass || (newPass && confirmPass && newPass === confirmPass)
  }

  const isResetButtonActive = () => {
    return resetKey.trim() !== '' && newPassword !== '' && confirmPassword !== '' && newPassword === confirmPassword
  }

  return (
    <div className={classes.formWrapper}>
      <div className={classes.header}>Reset Password</div>
      <form onSubmit={sendResetPassword}>
        <FormInput
          labelName={'RESET KEY FROM EMAIL'}
          handleChange={updateResetKeyValue}
          name={'resetKey'}
          value={resetKey}
        />
        <FormInput
          labelName={'NEW PASSWORD'}
          handleChange={updateNewPasswordValue}
          name={'newPassword'}
          type={'password'}
          value={newPassword}
        />
        <FormInput
          labelName={'CONFIRM PASSWORD'}
          handleChange={updateConfirmPasswordValue}
          name={'confirmPassword'}
          type={'password'}
          value={confirmPassword}
        />
        <div className={classes.buttonWrapper}>
          <AuthBtn
            classes={cx(classes.formBtn, isResetButtonActive() ? classes.activeBtn : classes.disable)}
            handleClick={sendResetPassword}
            btnName={'Reset'}
          />
        </div>
        {infoMessage && <span>{infoMessage}</span>}
        {formError && <div className={classes.formValidationErrors}>{formError}</div>}
      </form>
    </div>
  )
}

const useStyles = createUseStyles({
  formWrapper: {
    border: '0.5px solid black',
    padding: '3rem',
    display: 'flex',
    flexDirection: 'column',
    width: '30rem',
    maxWidth: '30rem',
    marginLeft: 'auto',
    marginRight: 'auto',
    minHeight: '42rem',
    fontSize: 'inherit',
    '& form': {},
    '& label': {
      display: 'flex',
      flexDirection: 'column',
      marginTop: '3rem',
      fontSize: 'inherit',
    },
  },
  header: {
    color: '#18397D',
    fontSize: '2rem',
    fontWeight: '900',
  },
  buttonWrapper: {
    marginTop: '2rem',
    display: 'flex',
    justifyContent: 'flex-end',
  },
  formBtn: {
    width: '9rem',
    height: '3rem',
    fontSize: '1.5rem',
    fontWeight: '600',
  },
  disable: {
    backgroundColor: '#D3D3D3',
  },
  activeBtn: {
    backgroundColor: '#E5A650',
    cursor: 'pointer',
    color: 'white',
  },
  formValidationErrors: {
    color: 'red',
    width: '100%',
  },
})

export default ResetPassword
