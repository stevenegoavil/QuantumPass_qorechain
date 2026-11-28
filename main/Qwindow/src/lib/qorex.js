import { getQorexNative } from '@qorechain/qorex-types'

export const CHAIN_ID = 'qorechain-diana'

export async function connectQorex() {
  const native = getQorexNative()
  if (!native) throw new Error('QoreX not detected in this browser')
  await native.enable(CHAIN_ID)
  const key = await native.getKey(CHAIN_ID)
  return key.bech32Address
}