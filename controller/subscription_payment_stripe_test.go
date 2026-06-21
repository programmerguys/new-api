package controller

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"github.com/stripe/stripe-go/v81"
)

func TestBuildStripeSubscriptionSessionParamsDoesNotSetCustomerCreation(t *testing.T) {
	params := buildStripeSubscriptionSessionParams("sub_ref_test", "", "buyer@example.com", "price_test")

	require.NotNil(t, params)
	assert.Equal(t, "sub_ref_test", *params.ClientReferenceID)
	assert.Equal(t, string(stripe.CheckoutSessionModeSubscription), *params.Mode)
	assert.Equal(t, "buyer@example.com", *params.CustomerEmail)
	assert.Nil(t, params.CustomerCreation)
}

func TestBuildStripeSubscriptionSessionParamsUsesExistingCustomer(t *testing.T) {
	params := buildStripeSubscriptionSessionParams("sub_ref_test", "cus_test", "buyer@example.com", "price_test")

	require.NotNil(t, params)
	assert.Equal(t, "cus_test", *params.Customer)
	assert.Nil(t, params.CustomerEmail)
	assert.Nil(t, params.CustomerCreation)
}
