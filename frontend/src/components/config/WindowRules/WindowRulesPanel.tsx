import React from 'react';
import { Plus, Pencil, Trash2, Lightbulb } from 'lucide-react';
import { Button } from '../../common/Button';
import { Select } from '../../common/Select';
import { Input } from '../../common/Input';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { useConfigStore } from '../../../store/configStore';
import { useEditorStore } from '../../../store/editorStore';
import type { WindowRule, RuleMatch } from '../../../types/config';
import clsx from 'clsx';

const matchTypeOptions = [
  { value: 'window_process', label: 'Process' },
  { value: 'window_title', label: 'Title' },
  { value: 'window_class', label: 'Class' },
];

const conditionTypeOptions = [
  { value: 'equals', label: 'Equals' },
  { value: 'not_equals', label: 'Not Equals' },
  { value: 'regex', label: 'Regex' },
  { value: 'not_regex', label: 'Not Regex' },
];

interface ConditionEditorProps {
  condition: RuleMatch;
  onChange: (condition: RuleMatch) => void;
  onRemove: () => void;
}

function ConditionEditor({ condition, onChange, onRemove }: ConditionEditorProps) {
  const [matchType, setMatchType] = React.useState<string>(() => {
    if (condition.window_process) return 'window_process';
    if (condition.window_title) return 'window_title';
    if (condition.window_class) return 'window_class';
    return 'window_process';
  });

  const [conditionType, setConditionType] = React.useState<string>(() => {
    if (condition.window_process?.equals) return 'equals';
    if (condition.window_process?.not_equals) return 'not_equals';
    if (condition.window_process?.regex) return 'regex';
    if (condition.window_process?.not_regex) return 'not_regex';
    return 'equals';
  });

  const [value, setValue] = React.useState<string>(() => {
    const match = condition[matchType as keyof RuleMatch];
    if (match?.equals) return match.equals;
    if (match?.not_equals) return match.not_equals;
    if (match?.regex) return match.regex;
    if (match?.not_regex) return match.not_regex;
    return '';
  });

  React.useEffect(() => {
    const match = condition[matchType as keyof RuleMatch];
    if (match?.equals) {
      setConditionType('equals');
      setValue(match.equals);
    } else if (match?.not_equals) {
      setConditionType('not_equals');
      setValue(match.not_equals);
    } else if (match?.regex) {
      setConditionType('regex');
      setValue(match.regex);
    } else if (match?.not_regex) {
      setConditionType('not_regex');
      setValue(match.not_regex);
    }
  }, [condition, matchType]);

  const handleMatchTypeChange = (newMatchType: string) => {
    setMatchType(newMatchType);
    setConditionType('equals');
    setValue('');
    onChange({});
  };

  const handleConditionTypeChange = (newConditionType: string) => {
    setConditionType(newConditionType);
    const newCondition: RuleMatch = {};
    const match = { [newConditionType]: value };
    newCondition[matchType as keyof RuleMatch] = match;
    onChange(newCondition);
  };

  const handleValueChange = (newValue: string) => {
    setValue(newValue);
    const newCondition: RuleMatch = {};
    const match = { [conditionType]: newValue };
    newCondition[matchType as keyof RuleMatch] = match;
    onChange(newCondition);
  };

  return (
    <div className="flex items-center gap-2 p-2 bg-background rounded border border-border">
      <Select
        value={matchType}
        onValueChange={handleMatchTypeChange}
        options={matchTypeOptions}
      />
      <Select
        value={conditionType}
        onValueChange={handleConditionTypeChange}
        options={conditionTypeOptions}
      />
      <Input
        value={value}
        onChange={handleValueChange}
        placeholder="Value..."
        className="flex-1"
      />
      <button
        onClick={onRemove}
        className="p-1 text-gray-400 hover:text-danger transition-colors"
      >
        ×
      </button>
    </div>
  );
}

interface RuleEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rule: WindowRule | null;
}

function RuleEditor({ open, onOpenChange, rule }: RuleEditorProps) {
  const { config, updateConfig } = useConfigStore();
  const [conditions, setConditions] = React.useState<RuleMatch[]>([]);
  const [commands, setCommands] = React.useState<string[]>([]);
  const [newCommand, setNewCommand] = React.useState('');

  React.useEffect(() => {
    if (rule) {
      setConditions(rule.match);
      setCommands(rule.commands || []);
    } else {
      setConditions([]);
      setCommands([]);
    }
    setNewCommand('');
  }, [rule, open]);

  const handleAddCondition = () => {
    setConditions([...conditions, { window_process: { equals: '' } }]);
  };

  const handleRemoveCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const handleConditionChange = (index: number, newCondition: RuleMatch) => {
    const newConditions = [...conditions];
    newConditions[index] = newCondition;
    setConditions(newConditions);
  };

  const handleAddCommand = () => {
    if (newCommand.trim()) {
      setCommands([...commands, newCommand.trim()]);
      setNewCommand('');
    }
  };

  const handleRemoveCommand = (index: number) => {
    setCommands(commands.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    // Filter out empty conditions
    const validConditions = conditions.filter((c) => {
      const hasValue = c.window_process?.equals ||
        c.window_process?.not_equals ||
        c.window_process?.regex ||
        c.window_process?.not_regex ||
        c.window_title?.equals ||
        c.window_title?.not_equals ||
        c.window_title?.regex ||
        c.window_title?.not_regex ||
        c.window_class?.equals ||
        c.window_class?.not_equals ||
        c.window_class?.regex ||
        c.window_class?.not_regex;
      return hasValue;
    });

    const newRule: WindowRule = {
      match: validConditions,
      commands,
    };

    if (rule) {
      const index = config.window_rules.indexOf(rule);
      const newRules = [...config.window_rules];
      newRules[index] = newRule;
      updateConfig('window_rules', newRules);
    } else {
      updateConfig('window_rules', [...config.window_rules, newRule]);
    }

    onOpenChange(false);
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={rule ? '编辑规则' : '添加规则'}
      onConfirm={handleSave}
      onCancel={() => onOpenChange(false)}
      confirmLabel="保存"
    >
      <div className="space-y-4 py-4">
        {/* Match Conditions */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">
            匹配条件（满足任一条件即触发）
          </label>
          <div className="space-y-2">
            {conditions.map((condition, index) => (
              <ConditionEditor
                key={index}
                condition={condition}
                onChange={(newCondition) => handleConditionChange(index, newCondition)}
                onRemove={() => handleRemoveCondition(index)}
              />
            ))}
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleAddCondition}
            className="mt-2"
          >
            + 添加条件
          </Button>
        </div>

        {/* Commands */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">执行命令</label>
          <div className="space-y-2">
            {commands.map((cmd, index) => (
              <div
                key={index}
                className="flex items-center gap-2 p-2 bg-background rounded border border-border"
              >
                <code className="flex-1 text-sm text-white font-mono">{cmd}</code>
                <button
                  onClick={() => handleRemoveCommand(index)}
                  className="p-1 text-gray-400 hover:text-danger transition-colors"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Input
              value={newCommand}
              onChange={setNewCommand}
              placeholder="输入命令..."
              className="flex-1"
            />
            <Button variant="secondary" size="sm" onClick={handleAddCommand}>
              添加
            </Button>
          </div>
        </div>
      </div>
    </ConfirmDialog>
  );
}

export function WindowRulesPanel() {
  const { config, updateConfig } = useConfigStore();
  const { editingRule, ruleDialogOpen, openRuleDialog, closeRuleDialog } = useEditorStore();
  const [deleteTarget, setDeleteTarget] = React.useState<WindowRule | null>(null);

  const handleDelete = (rule: WindowRule) => {
    const newRules = config.window_rules.filter((r) => r !== rule);
    updateConfig('window_rules', newRules);
    setDeleteTarget(null);
  };

  const getMatchSummary = (rule: WindowRule): string => {
    return rule.match
      .map((m) => {
        const keys = Object.keys(m);
        if (keys.length === 0) return '';
        const key = keys[0];
        const cond = m[key as keyof RuleMatch];
        if (!cond) return '';
        const type = cond.equals ? 'equals' :
          cond.not_equals ? 'not_equals' :
            cond.regex ? 'regex' : 'not_regex';
        const val = cond.equals || cond.not_equals || cond.regex || cond.not_regex || '';
        return `${key} ${type} "${val}"`;
      })
      .filter(Boolean)
      .join(', ');
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">窗口规则</h2>
        <Button
          variant="primary"
          size="sm"
          onClick={() => openRuleDialog()}
        >
          <Plus className="w-4 h-4 mr-1" />
          添加规则
        </Button>
      </div>

      {/* Description */}
      <div className="flex items-start gap-2 text-xs text-gray-400 bg-surface border border-border rounded-lg p-3">
        <Lightbulb className="w-3 h-3 mt-0.5 flex-shrink-0" />
        <span>窗口规则用于自动匹配特定窗口并执行相应操作，如移动到工作区、调整大小、设置透明度等</span>
      </div>

      {/* Rules List */}
      {config.window_rules.length === 0 ? (
        <div className="bg-surface border border-border rounded-lg p-8 text-center">
          <p className="text-gray-400">暂无窗口规则配置</p>
          <p className="text-xs text-gray-500 mt-1">
            点击"添加规则"创建一个
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {config.window_rules.map((rule, index) => (
            <div
              key={index}
              className="bg-surface border border-border rounded-lg p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="text-xs text-gray-500 mb-2">
                    规则 #{index + 1}
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-gray-400">匹配条件:</div>
                    <code className="text-sm text-white font-mono block">
                      {getMatchSummary(rule) || '(无条件)'}
                    </code>
                  </div>
                  <div className="mt-2 space-y-1">
                    <div className="text-xs text-gray-400">执行命令:</div>
                    {(rule.commands || []).map((cmd, i) => (
                      <code
                        key={i}
                        className="text-sm text-primary font-mono block"
                      >
                        {cmd}
                      </code>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => openRuleDialog(rule)}
                    className="p-1 text-gray-400 hover:text-white transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(rule)}
                    className="p-1 text-gray-400 hover:text-danger transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rule Editor Dialog */}
      <RuleEditor
        open={ruleDialogOpen}
        onOpenChange={closeRuleDialog}
        rule={editingRule}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="删除规则"
        description="确定要删除这个规则吗？"
        confirmLabel="删除"
        variant="danger"
        onConfirm={() => { if (deleteTarget) handleDelete(deleteTarget); }}
      />
    </div>
  );
}
