import { getQorexNative } from '@qorechain/qorex-types'
import { Registry, defaultRegistryTypes } from '@cosmjs/proto-signing'
import { openEvmWindowMsg, closeEvmWindowMsg, qorechainRegistryTypes } from '@qorechain/sdk'

const registry = new Registry([...defaultRegistryTypes, ...qorechainRegistryTypes])

export const CHAIN_ID = 'qorechain-diana'

export async function connectQorex() {
  const native = getQorexNative()
  if (!native) throw new Error('QoreX not detected in this browser')
  await native.enable(CHAIN_ID)
  const key = await native.getKey(CHAIN_ID)
  return key.bech32Address
}

async function send(msg) {
  const native = getQorexNative()
  if (!native) throw new Error('QoreX not detected in this browser')
  const bytes = registry.encode(msg)
  return native.signAndBroadcast({
    chainId: CHAIN_ID,
    messages: [{ typeUrl: msg.typeUrl, value: bytes }],
    gasLimit: 400000,
  })
}

export function openWindow(sender, { blocks, maxTxs, maxValueUqor }) {
  return send(openEvmWindowMsg({ sender, blocks, maxTxs, maxValue: String(maxValueUqor) }))
}

export function closeWindow(sender) {
  return send(closeEvmWindowMsg(sender))
}