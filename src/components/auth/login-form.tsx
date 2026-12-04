'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../ui/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '../ui/field'
import { Input } from '../ui/input'
import { Spinner } from '../ui/spinner'
import { toast } from 'sonner'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '../ui/input-group'
import { Eye, EyeClosed } from 'lucide-react'
import { useLogin } from '@/lib/auth/auth.hook'
import { LoginSchema, type LoginRequest } from '@/lib/auth/auth.schema'

/**
 * Creates a FieldSet consists of email and password Field
 */
export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const { login, isPending } = useLogin((_args, res) => {
    toast.dismiss()
    if (res.error) {
      toast.error(res.error.title, {
        description: res.error.detail,
        position: 'top-center',
      })
    }
    if (res.data) {
      reset()
      setShowPassword(false)
      router.replace('/')
    }
  })

  const onSubmit = (data: LoginRequest) => {
    login(data)
  }

  return (
    <FieldSet>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              aria-invalid={!!errors.email}
              placeholder="example@email.com"
              {...register('email')}
            />
            {errors.email && <FieldError>{errors.email.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="password"
                type={showPassword ? undefined : 'password'}
                aria-invalid={!!errors.password}
                {...register('password')}
              />
              <InputGroupAddon align={'inline-end'}>
                <InputGroupButton
                  aria-label={
                    showPassword ? 'Tutup password' : 'Lihat password'
                  }
                  title={showPassword ? 'Tutup password' : 'Lihat password'}
                  size="icon-xs"
                  onClick={() => {
                    setShowPassword((p) => !p)
                  }}
                >
                  {showPassword ? <EyeClosed /> : <Eye />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {errors.password && (
              <FieldError>{errors.password.message}</FieldError>
            )}
          </Field>
          <Field>
            <Button type="submit" disabled={isPending} icon-data="inline-start">
              {isPending && <Spinner />} Login
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldSet>
  )
}
