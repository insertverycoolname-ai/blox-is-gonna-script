import React, { useState } from "react";
import { Zap, Sparkles, Copy, Check, Download, AlertTriangle } from "lucide-react";
import BlockyButton from "@/components/ui-custom/BlockyButton";
import BlockyCard from "@/components/ui-custom/BlockyCard";
import CodeDisplay from "@/components/ui-custom/CodeDisplay";

const SUGGESTIONS = [
  "Create a coin collection system where coins float, spin, and respawn after 30 seconds. Award 10 coins on touch and update the player's leaderstat.",
  "Build a daily reward system that gives increasing rewards for consecutive login days using DataStore.",
  "Make a local script for a sprint ability that doubles walk speed when holding Shift, with a stamina bar GUI.",
  "Create a ModuleScript inventory system with functions to add, remove, and check for items.",
  "Build a round-based game system with a lobby, countdown timer, teleporting players to the arena, and announcing winners.",
  "Create a pet follow system where a model follows the player with smooth movement and a floating name tag.",
];

const SCRIPT_TYPES = [
  { value: "Script",       label: "Server Script",  desc: "Runs on the server" },
  { value: "LocalScript",  label: "Local Script",    desc: "Runs on the client" },
  { value: "ModuleScript", label: "Module Script",   desc: "Reusable module" },
];

// Static example scripts shown when no API key is configured
const EXAMPLE_SCRIPTS = {
  Script: `-- Server Script: Coin Collection System
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

local COIN_VALUE = 10
local RESPAWN_TIME = 30

local function setupLeaderstats(player)
    local leaderstats = Instance.new("Folder")
    leaderstats.Name = "leaderstats"
    leaderstats.Parent = player

    local coins = Instance.new("IntValue")
    coins.Name = "Coins"
    coins.Value = 0
    coins.Parent = leaderstats
end

local function onCoinTouched(coin, hit)
    local player = Players:GetPlayerFromCharacter(hit.Parent)
    if not player then return end

    local leaderstats = player:FindFirstChild("leaderstats")
    if not leaderstats then return end

    coin.Parent = nil
    leaderstats.Coins.Value += COIN_VALUE

    task.delay(RESPAWN_TIME, function()
        coin.Parent = workspace.Coins
    end)
end

-- Setup coins
for _, coin in ipairs(workspace:WaitForChild("Coins"):GetChildren()) do
    coin.Touched:Connect(function(hit)
        onCoinTouched(coin, hit)
    end)
end

Players.PlayerAdded:Connect(setupLeaderstats)`,

  LocalScript: `-- LocalScript: Sprint Ability with Stamina Bar
local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local RunService = game:GetService("RunService")

local player = Players.LocalPlayer
local character = player.Character or player.CharacterAdded:Wait()
local humanoid = character:WaitForChild("Humanoid")

local WALK_SPEED = 16
local SPRINT_SPEED = 32
local MAX_STAMINA = 100
local DRAIN_RATE = 20
local REGEN_RATE = 10

local stamina = MAX_STAMINA
local isSprinting = false

-- Create stamina GUI
local screenGui = Instance.new("ScreenGui")
screenGui.Name = "StaminaGui"
screenGui.Parent = player.PlayerGui

local frame = Instance.new("Frame")
frame.Size = UDim2.new(0.2, 0, 0.02, 0)
frame.Position = UDim2.new(0.4, 0, 0.9, 0)
frame.BackgroundColor3 = Color3.fromRGB(40, 40, 40)
frame.Parent = screenGui

local bar = Instance.new("Frame")
bar.Size = UDim2.new(1, 0, 1, 0)
bar.BackgroundColor3 = Color3.fromRGB(0, 180, 255)
bar.Parent = frame

RunService.Heartbeat:Connect(function(dt)
    isSprinting = UserInputService:IsKeyDown(Enum.KeyCode.LeftShift) and stamina > 0

    if isSprinting then
        stamina = math.max(0, stamina - DRAIN_RATE * dt)
        humanoid.WalkSpeed = SPRINT_SPEED
    else
        stamina = math.min(MAX_STAMINA, stamina + REGEN_RATE * dt)
        humanoid.WalkSpeed = WALK_SPEED
    end

    bar.Size = UDim2.new(stamina / MAX_STAMINA, 0, 1, 0)
end)`,

  ModuleScript: `-- ModuleScript: Inventory System
local Inventory = {}
Inventory.__index = Inventory

function Inventory.new(player)
    local self = setmetatable({}, Inventory)
    self.player = player
    self.items = {}
    return self
end

function Inventory:AddItem(itemName, quantity)
    quantity = quantity or 1
    if self.items[itemName] then
        self.items[itemName] += quantity
    else
        self.items[itemName] = quantity
    end
    print(self.player.Name .. " received " .. quantity .. "x " .. itemName)
    return true
end

function Inventory:RemoveItem(itemName, quantity)
    quantity = quantity or 1
    if not self:HasItem(itemName, quantity) then
        return false, "Not enough " .. itemName
    end
    self.items[itemName] -= quantity
    if self.items[itemName] <= 0 then
        self.items[itemName] = nil
    end
    return true
end

function Inventory:HasItem(itemName, quantity)
    quantity = quantity or 1
    return (self.items[itemName] or 0) >= quantity
end

function Inventory:GetQuantity(itemName)
    return self.items[itemName] or 0
end

function Inventory:GetAll()
    return self.items
end

return Inventory`,
};

export default function Generate() {
  const [description, setDescription] = useState("");
  const [scriptType, setScriptType] = useState("Script");
  const [generatedCode, setGeneratedCode] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [showApiInput, setShowApiInput] = useState(false);
  const [error, setError] = useState("");

  const handleSuggestion = (s) => setDescription(s);

  const detectScriptType = (text) => {
    const lower = text.toLowerCase();
    if (lower.includes("module") || lower.includes("reusable") || lower.includes("library")) return "ModuleScript";
    if (lower.includes("local") || lower.includes("client") || lower.includes("gui") || lower.includes("input") || lower.includes("camera")) return "LocalScript";
    return "Script";
  };

  const generateWithAPI = async () => {
    if (!apiKey.trim()) {
      setError("Please enter your Anthropic API key.");
      return;
    }
    setIsGenerating(true);
    setError("");
    try {
      const detectedType = detectScriptType(description);
      setScriptType(detectedType);

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [{
            role: "user",
            content: `You are an expert Roblox Luau programmer. Generate a complete, functional ${detectedType} for the following request. Return ONLY the raw Luau code with no markdown, no backticks, no explanation — just the code with comments inside it.

Request: ${description}`,
          }],
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || "API request failed");
      }

      const data = await response.json();
      const code = data.content?.[0]?.text?.trim() || "";
      setGeneratedCode(code);
    } catch (e) {
      setError(e.message || "Generation failed. Check your API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const generateExample = () => {
    const type = detectScriptType(description);
    setScriptType(type);
    setGeneratedCode(EXAMPLE_SCRIPTS[type]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black font-heading mb-2">
          SCRIPT <span className="text-primary">GENERATOR</span>
        </h1>
        <p className="text-muted-foreground">
          Describe your script in plain English. Choose to use your own Anthropic API key or view an example.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Input Panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* Script type selector */}
          <BlockyCard animate={false}>
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
              Script Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SCRIPT_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setScriptType(t.value)}
                  className={`p-3 border-2 text-left transition-all ${
                    scriptType === t.value
                      ? "border-primary/50 bg-primary/10 text-primary"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <p className="text-xs font-bold">{t.label}</p>
                  <p className="text-[10px] text-muted-foreground">{t.desc}</p>
                </button>
              ))}
            </div>
          </BlockyCard>

          {/* Description */}
          <BlockyCard animate={false}>
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
              Describe Your Script
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you want the script to do. Be specific — mention game objects, player actions, events, rewards, etc."
              className="w-full border-2 border-border bg-muted/30 p-3 min-h-[160px] font-medium text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none"
            />
          </BlockyCard>

          {/* API Key section */}
          <BlockyCard animate={false}>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Anthropic API Key
              </label>
              <button
                onClick={() => setShowApiInput(!showApiInput)}
                className="text-[10px] text-primary font-bold hover:underline"
              >
                {showApiInput ? "Hide" : "Use my key"}
              </button>
            </div>
            {showApiInput && (
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-ant-..."
                className="w-full border-2 border-border bg-muted/30 p-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 font-mono"
              />
            )}
            <p className="text-[10px] text-muted-foreground mt-2">
              Your key is never stored or sent anywhere except directly to Anthropic.
              Get one at <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">console.anthropic.com</a>
            </p>
          </BlockyCard>

          {error && (
            <div className="flex items-center gap-2 p-3 border-2 border-destructive/30 bg-destructive/10 text-sm">
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2">
            <BlockyButton
              variant="primary"
              className="flex-1 py-3"
              onClick={generateWithAPI}
              disabled={!description.trim() || isGenerating}
            >
              {isGenerating ? (
                <><span className="animate-spin mr-2">⟳</span> Generating...</>
              ) : (
                <><Zap className="w-4 h-4 mr-2" /> Generate</>
              )}
            </BlockyButton>
            <BlockyButton
              variant="ghost"
              className="flex-1 py-3"
              onClick={generateExample}
              disabled={!description.trim()}
            >
              <Sparkles className="w-4 h-4 mr-2" /> Example
            </BlockyButton>
          </div>
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-3 space-y-4">
          {!generatedCode && !isGenerating && (
            <BlockyCard className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-muted flex items-center justify-center border-2 border-border mb-4">
                <Zap className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-bold text-lg mb-1">No Script Yet</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Describe what you want, then click Generate (with your API key) or Example to see a sample.
              </p>
            </BlockyCard>
          )}

          {isGenerating && (
            <BlockyCard className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 flex items-center justify-center mb-4">
                <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
              <p className="font-bold text-primary">Writing your Luau script...</p>
            </BlockyCard>
          )}

          {generatedCode && (
            <CodeDisplay code={generatedCode} title="Generated Script" scriptType={scriptType} />
          )}

          {/* Quick suggestions */}
          <BlockyCard animate={false}>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Quick Ideas</p>
            <div className="space-y-1.5">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggestion(s)}
                  className="text-left text-xs p-2.5 border border-border bg-card hover:border-primary/30 hover:bg-primary/5 transition-colors w-full truncate"
                >
                  {s}
                </button>
              ))}
            </div>
          </BlockyCard>
        </div>
      </div>
    </div>
  );
}
