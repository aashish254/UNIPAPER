export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center text-white font-semibold text-xs">
                U
              </div>
              <span className="font-semibold text-gray-900">Unipaper</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              A crowdsourced repository of university past papers.
            </p>
          </div>
          <div>
            <div className="text-xs font-medium text-gray-500 mb-3">
              Product
            </div>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="/browse" className="hover:text-gray-900">
                  Browse
                </a>
              </li>
              <li>
                <a href="/upload" className="hover:text-gray-900">
                  Upload
                </a>
              </li>
              <li>
                <a href="/premium" className="hover:text-gray-900">
                  Premium
                </a>
              </li>
              <li>
                <a href="/leaderboard" className="hover:text-gray-900">
                  Leaderboard
                </a>
              </li>
            </ul>
          </div>
          <div>
            <div className="text-xs font-medium text-gray-500 mb-3">Earn</div>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="/dashboard" className="hover:text-gray-900">
                  Dashboard
                </a>
              </li>
              <li>
                <a href="/requests" className="hover:text-gray-900">
                  Requests
                </a>
              </li>
              <li>
                <a href="/me" className="hover:text-gray-900">
                  Referrals
                </a>
              </li>
            </ul>
          </div>
          <div>
            <div className="text-xs font-medium text-gray-500 mb-3">
              Account
            </div>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="/account/signin" className="hover:text-gray-900">
                  Sign in
                </a>
              </li>
              <li>
                <a href="/account/signup" className="hover:text-gray-900">
                  Sign up
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-gray-200 text-xs text-gray-500 flex flex-wrap justify-between gap-2">
          <span>© Unipaper</span>
          <span>Made with care for students.</span>
        </div>
      </div>
    </footer>
  );
}
