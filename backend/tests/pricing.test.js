import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activePrice, calculateTotals, isCodAllowed } from '../src/services/pricing.js'

const settings = { delivery_charge: 60, free_delivery_above: 1000, cod_limit: 5000 }

test('discount price wins when set, else full price', () => {
  assert.equal(activePrice({ price: 2999, discount_price: 1300 }), 1300)
  assert.equal(activePrice({ price: 2999, discount_price: null }), 2999)
})

test('delivery is charged below the free threshold', () => {
  const t = calculateTotals(500, settings)
  assert.equal(t.deliveryCharge, 60)
  assert.equal(t.total, 560)
  assert.equal(t.isFreeDelivery, false)
})

test('delivery is free at and above the threshold', () => {
  assert.equal(calculateTotals(1000, settings).deliveryCharge, 0)
  assert.equal(calculateTotals(2600, settings).total, 2600)
})

test('empty order has no delivery charge', () => {
  assert.equal(calculateTotals(0, settings).total, 0)
})

test('COD is allowed only up to the limit', () => {
  assert.equal(isCodAllowed(5000, settings), true)
  assert.equal(isCodAllowed(5001, settings), false)
  assert.equal(isCodAllowed(100, { ...settings, cod_limit: 0 }), false)
})
