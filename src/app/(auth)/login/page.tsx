import { login } from './actions'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange/5 to-teal/5 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-archivo text-3xl font-light text-charcoal mb-2">
            Admin Portal
          </h1>
          <p className="text-gray-600">Sign in to access the database</p>
        </div>

        <form action={login} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-charcoal mb-2" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange focus:ring-1 focus:ring-orange/20"
              placeholder="admin@olyth.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange focus:ring-1 focus:ring-orange/20"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-orange to-orange-dark text-white rounded-lg font-medium hover:shadow-lg transition-all"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  )
}
