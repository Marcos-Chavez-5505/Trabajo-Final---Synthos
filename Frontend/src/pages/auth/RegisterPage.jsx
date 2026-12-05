import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRegister } from '@synthos/shared'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { toastMessages } from '@/lib/toastMessages.js'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { formData, error, errorFields, submitting, handleChange, handleSubmit } = useRegister()
  const formRef = useRef(null)

  const fieldErrorProps = (name) =>
    errorFields.includes(name)
      ? { 'aria-invalid': true, 'aria-describedby': 'register-error' }
      : {}

  useEffect(() => {
    if (error) toastMessages.registerError(error)
  }, [error])

  useEffect(() => {
    if (errorFields[0]) formRef.current?.elements[errorFields[0]]?.focus()
  }, [errorFields])

  const onSubmit = async (e) => {
    const result = await handleSubmit(e)
    if (result?.success) {
      navigate('/home', { replace: true })
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 Wall">
      <section className="w-full max-w-md rounded-xl p-8 SurfaceLight Elevation1">
        <h1 className="Header3">Crear cuenta</h1>
        <p className="mt-1 TextMedium opacity-70">Registrate para empezar a escuchar.</p>

        <form ref={formRef} onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="TextMedium opacity-80">Nombre de usuario</span>
            <Input
              className="mt-1 TextRegluar"
              type="text"
              name="username"
              {...fieldErrorProps('username')}
              value={formData.username}
              onChange={handleChange}
              placeholder="Tu nombre"
            />
          </label>

          <label className="block">
            <span className="TextMedium opacity-80">Email</span>
            <Input
              className="mt-1 TextRegluar"
              type="email"
              name="email"
              {...fieldErrorProps('email')}
              value={formData.email}
              onChange={handleChange}
              placeholder="correo@ejemplo.com"
            />
          </label>

          <label className="block">
            <span className="TextMedium opacity-80">Contraseña</span>
            <Input
              className="mt-1 TextRegluar"
              type="password"
              name="password"
              {...fieldErrorProps('password')}
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
          </label>

          <label className="block">
            <span className="TextMedium opacity-80">Confirmar contraseña</span>
            <Input
              className="mt-1 TextRegluar"
              type="password"
              name="confirmPassword"
              {...fieldErrorProps('confirmPassword')}
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
            />
          </label>

          {error && (
            <p id="register-error" className="rounded px-3 py-2 Salmon TextMedium">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="h-10 w-full Button"
          >
            {submitting ? 'Creando cuenta…' : 'Crear cuenta'}
          </Button>
        </form>

        <p className="mt-6 text-center TextMedium opacity-70">
          ¿Ya tenés cuenta?{' '}
          <Link to="/login" className="underline">
            Iniciá sesión
          </Link>
        </p>
      </section>
    </main>
  )
}