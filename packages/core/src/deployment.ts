export function createDeploymentCodeResolver(standaloneCode: string, useLocalCode: boolean) {
  let deploymentCode: Promise<string> | undefined
  return function resolveDeploymentCode() {
    if (useLocalCode) return Promise.resolve(standaloneCode)

    deploymentCode ??= fetch('/admin-config.json', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return standaloneCode
        const config: { deploymentCode?: unknown } = await response.json()
        return typeof config.deploymentCode === 'string' && config.deploymentCode ? config.deploymentCode : standaloneCode
      })
      .catch(() => standaloneCode)
    return deploymentCode
  }
}
