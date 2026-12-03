import { useEffect, useState } from 'react'
import { get } from '../../shared/api'
import { errorText } from '../../shared/lib/errors'

/** Dashboard response is server state; the page owns only presentation state. */
export function useDashboardData() {
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    get('/dashboard')
      .then(result => { if (active) setData(result) })
      .catch(cause => { if (active) setError(errorText(cause)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return { data, error, loading }
}
